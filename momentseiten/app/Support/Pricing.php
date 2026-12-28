<?php

namespace App\Support;

use App\Models\PriceVersion;
use App\Models\Project;
use App\Models\ServiceOrder;
use DomainException;
use Illuminate\Support\Collection;

/** Einzige Quelle für Preise und Leistungen – Checkout, Preisseiten und strukturierte Daten lesen hier. */
class Pricing
{
    private static ?array $current = null;

    public static function current(): array
    {
        return self::$current ??= rescue(fn () => PriceVersion::where('active', true)->latest('id')->first()?->data, null, false) ?? config('preise');
    }

    public static function flush(): void { self::$current = null; }

    public static function version(): string { return self::current()['version']; }

    public static function products(?string $brand = null, array|string|null $types = null): Collection
    {
        // jsonb erhält keine Reihenfolge, deshalb gilt die der Konfiguration; neue Produkte folgen am Ende
        $order = array_flip(array_keys(config('preise.produkte')));

        return collect(self::current()['produkte'])->sortBy(fn ($p, $k) => $order[$k] ?? 999)->map(fn ($p, $k) => ['key' => $k] + $p + ['limits' => [], 'features' => []])
            ->when($brand, fn ($c) => $c->where('bereich', $brand))->when($types, fn ($c) => $c->whereIn('typ', (array) $types));
    }

    public static function product(string $key): array
    {
        return self::products()->get($key) ?? throw new DomainException('Unbekanntes Produkt.');
    }

    public static function buyable(array $p): bool
    {
        return $p['preis'] !== null && empty($p['gesperrt']) && $p['typ'] !== 'anfrage';
    }

    public static function term(array $p): string
    {
        if (! empty($p['tage'])) {
            return $p['tage'].' Tage';
        }
        $m = $p['monate'] ?? 0;

        return $m >= 24 ? ($m / 12).' Jahre' : ($m ? $m.' Monate' : 'Laufzeit eures Pakets');
    }

    public static function expiry(array $p, $from = null)
    {
        $from = ($from ?? now())->copy();

        return ! empty($p['tage']) ? $from->addDays($p['tage']) : $from->addMonthsNoOverflow($p['monate'] ?? 0);
    }

    /** Ein von der Verwaltung hinterlegtes Festpreisangebot macht ein Anfrageprodukt für genau dieses Projekt buchbar. */
    private static function offered(?Project $project, array $p): array
    {
        if ($p['typ'] === 'anfrage' && $project && $amount = ServiceOrder::where(['project_id' => $project->id, 'product' => $p['key'], 'status' => 'entwurf'])->value('quote_amount')) {
            return ['preis' => $amount, 'typ' => 'service'] + $p;
        }

        return $p;
    }

    /**
     * Serverseitige Kalkulation mit Anrechnung und Preisdeckel.
     *
     * @return array{items: list<array>, total: int, hints: list<string>}
     */
    public static function quote(?Project $project, array $keys): array
    {
        $keys = array_values(array_unique($keys));
        if (! $keys) {
            throw new DomainException('Bitte wählen Sie ein Angebot.');
        }
        $products = array_map(fn ($k) => self::offered($project, self::product($k)), $keys);
        foreach ($products as $p) {
            if (! self::buyable($p)) {
                throw new DomainException($p['name'].' ist derzeit nicht direkt buchbar. '.($p['gesperrt'] ?? ''));
            }
            if ($project && $p['bereich'] !== $project->brand) {
                throw new DomainException('Dieses Angebot passt nicht zu diesem Projekt.');
            }
        }
        $active = $project ? $project->activeEntitlements() : collect();
        $main = array_values(array_filter($products, fn ($p) => in_array($p['typ'], ['paket', 'service', 'spiel'], true)));
        $extras = array_values(array_filter($products, fn ($p) => $p['typ'] === 'extra'));
        $renewals = array_values(array_filter($products, fn ($p) => $p['typ'] === 'verlaengerung'));
        if (count($main) > 1 || count($renewals) > 1) {
            throw new DomainException('Bitte nur ein Paket je Bestellung wählen.');
        }
        if ($renewals && ! $active->count() && ! ($project && $project->entitlements->count())) {
            throw new DomainException('Eine Verlängerung setzt ein gebuchtes Paket voraus.');
        }
        $hints = [];

        $have = $active->flatMap(fn ($e) => $e->features)->unique();
        $base = $main ? $have->merge($main[0]['features'])->unique() : $have;
        if (! $main && $extras && $active->isEmpty()) {
            throw new DomainException('Extras ergänzen ein bestehendes Paket. Bitte wählen Sie zuerst ein Paket.');
        }

        // Extras streichen, die das Paket bereits enthält
        $needed = [];
        foreach ($extras as $x) {
            if (collect($x['features'])->diff($base)->isEmpty()) {
                $hints[] = $x['name'].' ist bereits enthalten und wird nicht berechnet.';
            } else {
                $needed[] = $x;
            }
        }
        $offered = $base->merge(collect($needed)->flatMap(fn ($x) => $x['features']))->unique();
        foreach ($needed as $x) {
            if (! empty($x['braucht']) && ! $offered->contains($x['braucht'])) {
                throw new DomainException($x['name'].' setzt zusätzlich '.(self::requirementName($x['braucht'])).' voraus.');
            }
        }

        $best = self::lines($main, $needed, $active);
        // Preisdeckel: günstigeres Bündel oder Paket, das alles Gewünschte abdeckt
        if ($needed) {
            $brand = $needed[0]['bereich'];
            $want = $offered;
            $bundles = self::products($brand, 'extra')->filter(fn ($b) => ! empty($b['buendel']) && self::buyable($b))->values();
            foreach ($bundles as $b) {
                $rest = array_values(array_filter($needed, fn ($x) => $x['key'] !== $b['key'] && collect($x['features'])->diff($b['features'])->isNotEmpty()));
                $alt = self::lines($main, [$b, ...$rest], $active);
                if ($alt['total'] < $best['total']) {
                    $best = $alt;
                    $best['cap'] = $b['name'].' ist günstiger als die einzelnen Extras und enthält alles Gewählte.';
                }
            }
            if (! $main || $main[0]['typ'] === 'paket') {
                foreach (self::products($brand, 'paket') as $p) {
                    if ($want->diff($p['features'])->isEmpty() && self::sameTerm($p, $main[0] ?? null, $active)) {
                        $alt = self::lines([$p], [], $active);
                        if ($alt['total'] < $best['total']) {
                            $best = $alt;
                            $best['cap'] = $p['name'].' ist günstiger als eure Auswahl und enthält alles Gewählte.';
                        }
                    }
                }
            }
        }
        if (isset($best['cap'])) {
            $hints[] = $best['cap'];
        }
        foreach ($renewals as $r) {
            $best['items'][] = self::line($r, 0);
            $best['total'] += $r['preis'];
        }
        if (! $best['items']) {
            throw new DomainException('Alle gewählten Leistungen sind bereits enthalten.');
        }

        return ['items' => $best['items'], 'total' => $best['total'], 'hints' => array_merge($hints, $best['hints'] ?? [])];
    }

    private static function requirementName(string $feature): string
    {
        return ['fotoaufgaben' => 'die Fotoaufgaben', 'gastuploads' => 'Gästeuploads (z. B. über Premium)'][$feature] ?? $feature;
    }

    private static function sameTerm(array $p, ?array $chosen, Collection $active): bool
    {
        $months = $chosen['monate'] ?? $active->map(fn ($e) => self::products()->get($e->product))->first(fn ($x) => $x && $x['typ'] === 'paket')['monate'] ?? null;

        return $months !== null && $months === ($p['monate'] ?? null);
    }

    private static function line(array $p, int $credit): array
    {
        $credit = min($credit, $p['preis']);

        return ['product' => $p['key'], 'name' => $p['name'], 'typ' => $p['typ'], 'list_price' => $p['preis'], 'credit' => $credit, 'price' => $p['preis'] - $credit,
            'features' => $p['features'], 'limits' => $p['limits'], 'monate' => $p['monate'] ?? null, 'tage' => $p['tage'] ?? null,
            'korrekturen' => $p['korrekturen'] ?? null, 'lieferung_werktage' => $p['lieferung_werktage'] ?? null];
    }

    private static function lines(array $main, array $extras, Collection $active): array
    {
        $items = [];
        $hints = [];
        $used = [];
        foreach ([...$main, ...$extras] as $p) {
            $credit = 0;
            foreach ($active as $e) {
                $old = self::products()->get($e->product);
                if (! $old || isset($used[$e->id]) || $e->paid_value === 0 || $old['typ'] === 'verlaengerung') {
                    continue;
                }
                $covered = collect($e->features)->diff($p['features'])->isEmpty();
                $isMain = $p['typ'] !== 'extra';
                if ($p['typ'] === 'paket' && in_array($old['typ'], ['paket', 'service'], true) && ($old['rang'] ?? 0) >= $p['rang'] && collect($p['features'])->diff($e->features)->isEmpty()) {
                    throw new DomainException('Dieses oder ein größeres Paket ist bereits gebucht. Für mehr Zeit gibt es die Verlängerung.');
                }
                $sameTerm = $old['typ'] === 'extra' || ($old['monate'] ?? null) === ($p['monate'] ?? null) && ($old['tage'] ?? null) === ($p['tage'] ?? null);
                if ($covered && ($isMain || $old['typ'] === 'extra')) {
                    if ($isMain && $old['typ'] !== 'extra' && ($old['rang'] ?? 0) >= ($p['rang'] ?? 0)) {
                        throw new DomainException('Dieses oder ein größeres Paket ist bereits gebucht. Für mehr Zeit gibt es die Verlängerung.');
                    }
                    if (! $sameTerm) {
                        $hints[] = 'Das bisherige Paket hat eine andere Laufzeit. Eine Anrechnung ist nur innerhalb gleicher Laufzeit möglich.';

                        continue;
                    }
                    $credit += $e->paid_value;
                    $used[$e->id] = true;
                }
            }
            $items[] = self::line($p, $credit);
        }

        return ['items' => $items, 'total' => array_sum(array_column($items, 'price')), 'hints' => $hints];
    }
}
