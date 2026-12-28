<?php

namespace App\Console\Commands;

use App\Models\ServiceOrder;
use App\Notifications\ServiceMail;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Process;

/** Prüft den Server und meldet Störungen per E-Mail, höchstens alle sechs Stunden dieselbe. Den Ausfall des ganzen Servers erkennt nur eine externe Prüfung von /up. */
class Gesundheit extends Command
{
    protected $signature = 'momentseiten:gesundheit {--melden : Störungen an BETREIBER_EMAIL senden}';

    protected $description = 'Warteschlange, Speicherplatz, Virenscanner und Sicherung prüfen';

    public function handle(): int
    {
        $x = [];
        $alt = DB::table('jobs')->whereNull('reserved_at')->min('available_at');
        if ($alt && now()->timestamp - $alt > 900) {
            $x[] = 'Der älteste Hintergrundauftrag wartet seit '.intdiv(now()->timestamp - $alt, 60).' Minuten. Läuft der Worker?';
        }
        if ($n = DB::table('failed_jobs')->where('failed_at', '>', now()->subDay())->count()) {
            $x[] = "$n fehlgeschlagene Hintergrundaufträge in 24 Stunden.";
        }
        $frei = disk_free_space(storage_path()) / max(1, disk_total_space(storage_path()));
        if ($frei < 0.15) {
            $x[] = 'Nur noch '.round($frei * 100).' % Speicherplatz frei.';
        }
        $scan = config('marke.medien.clamav');
        if (! $scan || ! is_file($scan) || (str_ends_with($scan, 'clamdscan') && Process::timeout(20)->run([$scan, '--ping', '3'])->failed())) {
            $x[] = 'Der Virenscanner antwortet nicht. Neue Uploads bleiben in Quarantäne.';
        }
        $stand = storage_path('app/letzte-sicherung');
        if (app()->isProduction() && (! is_file($stand) || filemtime($stand) < now()->subHours(30)->timestamp)) {
            $x[] = 'Die letzte erfolgreiche Sicherung ist älter als 30 Stunden.';
        }
        if ($n = ServiceOrder::whereNotNull('due_on')->where('due_on', '<', today())->whereNotIn('status', ['ausgeliefert', 'storniert', 'freigegeben', 'vorschau', 'angaben_fehlen'])->count()) {
            $x[] = "$n Gestaltungsaufträge sind überfällig.";
        }
        $x ? array_map($this->warn(...), $x) : $this->info('Alles in Ordnung.');
        $an = config('marke.betreiber.email');
        if ($x && $this->option('melden') && $an && Cache::add('gesundheit-'.md5(preg_replace('/\d+/', '', implode($x))), 1, now()->addHours(6))) {
            Notification::route('mail', $an)->notifyNow(new ServiceMail('Störung auf dem Server', $x));
        }

        return $x ? 1 : 0;
    }
}
