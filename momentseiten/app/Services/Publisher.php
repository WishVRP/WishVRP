<?php

namespace App\Services;

use App\Models\Project;
use App\Models\Revision;
use App\Models\ServiceOrder;
use App\Support\Audit;
use App\Support\Sections;
use DomainException;
use Illuminate\Support\Facades\DB;

class Publisher
{
    /** Speichert den Entwurf nur, wenn niemand dazwischen gespeichert hat. */
    public static function save(Project $p, array $doc, int $baseVersion): Project
    {
        $doc = Sections::clean($doc, $p);

        return DB::transaction(function () use ($p, $doc, $baseVersion) {
            $x = Project::whereKey($p->id)->lockForUpdate()->first();
            if ($x->content_version !== $baseVersion) {
                throw new ConflictException;
            }
            $x->update(['content' => $doc, 'title' => $doc['cover']['titel'], 'content_version' => $baseVersion + 1]);

            return $x;
        });
    }

    public static function snapshot(Project $p, string $reason): Revision
    {
        return DB::transaction(function () use ($p, $reason) {
            $x = Project::whereKey($p->id)->lockForUpdate()->first();

            return $p->revisions()->create(['number' => (int) $p->revisions()->max('number') + 1, 'content' => Sections::clean($x->content, $x), 'reason' => $reason, 'created_by' => auth()->id()]);
        });
    }

    public static function publish(Project $p, ?Revision $rev = null): Revision
    {
        $p->load('entitlements');
        if ($p->activeEntitlements()->isEmpty()) {
            throw new DomainException('Zum Veröffentlichen fehlt noch ein gebuchtes Paket.');
        }
        if ($p->status === 'blocked') {
            throw new DomainException('Diese Seite ist gesperrt.');
        }
        $open = ServiceOrder::where('project_id', $p->id)->whereNotIn('status', ['entwurf', 'ausgeliefert', 'storniert'])->latest('id')->first();
        if ($open && (! $rev || $open->approved_revision_id !== $rev->id)) {
            throw new DomainException('Solange die Gestaltung läuft, wird nur die von Ihnen freigegebene Fassung veröffentlicht.');
        }
        if ($rev && $rev->project_id !== $p->id) {
            throw new DomainException('Unbekannte Fassung.');
        }
        $rev ??= self::snapshot($p, 'publish');
        $p->update(['published_revision_id' => $rev->id, 'status' => 'published']);
        Qr::ensure($p);
        if ($p->brand === 'eventvault' && $p->hasFeature('gastuploads') && ! $p->qrTargets()->where('target', 'play')->whereNull('table_id')->exists()) {
            Qr::create($p, 'play', null, 'Mitmachen');
        }
        Audit::log('projekt.veroeffentlicht', $p, ['revision' => $rev->number]);

        return $rev;
    }
}
