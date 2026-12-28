<?php

namespace App\Services;

use App\Models\Membership;
use App\Models\Revision;
use App\Models\ServiceOrder;
use App\Models\User;
use App\Notifications\ServiceMail;
use App\Support\Audit;
use DomainException;
use Illuminate\Support\Facades\DB;

/** Schritte des Gestaltungsauftrags aus Sicht von Betrieb und Gestaltung. */
class Service
{
    public static function assign(ServiceOrder $s, ?User $u): void
    {
        if ($u && $u->role !== 'designer' && $u->role !== 'operator') {
            throw new DomainException('Aufträge gehen nur an Betrieb oder Gestaltung.');
        }
        DB::transaction(function () use ($s, $u) {
            self::withdraw($s);
            if ($u && $u->id !== $s->project->owner_id) {
                Membership::firstOrCreate(['project_id' => $s->project_id, 'user_id' => $u->id], ['role' => 'designer']);
            }
            $s->update(['designer_id' => $u?->id, 'status' => $u && $s->status === 'eingang' ? 'gestaltung' : $s->status]);
        });
        Audit::log('auftrag.zugewiesen', $s->project, ['person' => $u?->id]);
    }

    /** Zugriff der Gestaltung endet mit Auslieferung oder Neuzuweisung. */
    public static function withdraw(ServiceOrder $s): void
    {
        if ($s->designer_id) {
            Membership::where(['project_id' => $s->project_id, 'user_id' => $s->designer_id, 'role' => 'designer'])->delete();
        }
    }

    public static function present(ServiceOrder $s): Revision
    {
        $rev = DB::transaction(function () use ($s) {
            $x = ServiceOrder::whereKey($s->id)->lockForUpdate()->first();
            if (! in_array($x->status, ['gestaltung', 'aenderungen', 'vorschau'], true)) {
                throw new DomainException('Eine Vorschau ist erst möglich, wenn der Auftrag in Gestaltung ist.');
            }
            $rev = Publisher::snapshot($x->project, 'vorschau');
            $x->update(['status' => 'vorschau', 'review_revision_id' => $rev->id]);

            return $rev;
        });
        $s->refresh()->project->owner?->notify(new ServiceMail('Ihre Vorschau ist fertig', ['Fassung '.$rev->number.' liegt zur Prüfung bereit.', 'Kommentieren Sie einzelne Abschnitte oder geben Sie die Seite frei.'], 'Vorschau ansehen', url('/auftrag/'.$s->public_id)));
        Audit::log('auftrag.vorschau', $s->project, ['revision' => $rev->number]);

        return $rev;
    }

    public static function ask(ServiceOrder $s, string $text): void
    {
        if (in_array($s->status, ['entwurf', 'ausgeliefert', 'storniert'], true)) {
            throw new DomainException('In diesem Zustand sind keine Rückfragen vorgesehen.');
        }
        $s->comments()->create(['user_id' => auth()->id(), 'body' => $text]);
        $s->update(['status' => 'angaben_fehlen']);
        $s->project->owner?->notify(new ServiceMail('Uns fehlen noch Angaben', ['Für Ihre Seite haben wir eine Rückfrage. Sie steht im Auftrag.'], 'Auftrag öffnen', url('/auftrag/'.$s->public_id)));
    }

    public static function offer(ServiceOrder $s, int $cents): void
    {
        if ($s->status !== 'entwurf' || $cents < 100) {
            throw new DomainException('Ein Angebot ist nur vor der Bestellung möglich.');
        }
        $s->update(['quote_amount' => $cents]);
        $s->project->owner?->notify(new ServiceMail('Ihr Angebot liegt bereit', ['Wir haben Ihre Angaben geprüft und ein festes Angebot hinterlegt. Es entstehen erst Kosten, wenn Sie bestellen.'], 'Angebot ansehen', route('checkout', $s->project)));
        Audit::log('auftrag.angebot', $s->project, ['betrag' => $cents]);
    }
}
