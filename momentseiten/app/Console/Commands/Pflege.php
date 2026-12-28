<?php

namespace App\Console\Commands;

use App\Http\Controllers\ProjectController;
use App\Jobs\ProcessMedia;
use App\Models\Attendee;
use App\Models\Capsule;
use App\Models\Export;
use App\Models\Inquiry;
use App\Models\MarketingEvent;
use App\Models\Media;
use App\Models\Order;
use App\Models\Project;
use App\Models\Upload;
use App\Notifications\ServiceMail;
use App\Services\MediaPipeline;
use App\Services\Payments;
use App\Support\Loeschjournal;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;

/** Stündliche Aufgaben: Laufzeiten, Hinweise, Zeitkapseln, Löschfristen. */
class Pflege extends Command
{
    protected $signature = 'momentseiten:pflege';

    protected $description = 'Laufzeiten, Ablaufhinweise, Zeitkapseln und Löschfristen abarbeiten';

    public const EXPORT_FRIST_TAGE = 90;

    public function handle(): int
    {
        // Offene Bestellungen nach 24 Stunden schließen (gibt Gutscheine frei)
        Order::where('status', 'pending')->where('created_at', '<', now()->subDay())->each(fn ($o) => Payments::handle('intern', "ablauf-$o->id", 'canceled', $o, 0, now()));

        // Hinweise 60, 30 und 7 Tage vor Ablauf, je genau einmal
        foreach (Project::with('owner')->where('status', 'published')->where('is_demo', false)->whereBetween('expires_at', [now(), now()->addDays(60)])->get() as $p) {
            $left = (int) ceil(now()->diffInDays($p->expires_at));
            $step = $left <= 7 ? 7 : ($left <= 30 ? 30 : 60);
            $key = $p->expires_at->toDateString().'-'.$step;
            if ($p->setting('ablaufhinweis') !== $key) {
                $p->putSettings(['ablaufhinweis' => $key]);
                $mail = new ServiceMail('Laufzeit endet am '.$p->expires_at->format('d.m.Y'), ['Die Seite „'.$p->title.'“ ist noch bis '.$p->expires_at->format('d.m.Y').' erreichbar.', 'Sie können verlängern, dann funktionieren gedruckte QR-Codes unverändert weiter. Danach bleiben die Daten noch '.self::EXPORT_FRIST_TAGE.' Tage für Export oder Verlängerung gespeichert.'], 'Projekt öffnen', route('project', $p));
                $p->owner?->notify($mail);
                $p->legacy_contact && $step === 7 && Notification::route('mail', $p->legacy_contact)->notify(new ServiceMail('Eine Seite läuft bald ab', ['Sie sind als Nachlasskontakt der Seite „'.$p->title.'“ hinterlegt. Ihre Laufzeit endet am '.$p->expires_at->format('d.m.Y').'.', 'Für Verlängerung oder Übergabe schreiben Sie uns bitte über das Kontaktformular.'], 'Kontakt', url('/kontakt/')));
            }
        }
        // Abgelaufene Seiten schließen, Exportfrist setzen
        Project::where('status', 'published')->where('expires_at', '<=', now())->each(fn ($p) => $p->update(['status' => 'expired', 'delete_after' => now()->addDays(self::EXPORT_FRIST_TAGE)]));

        // Löschfristen: verwaiste anonyme Entwürfe und abgelaufene Projekte
        Project::whereNotNull('delete_after')->where('delete_after', '<', now())->where('is_demo', false)->where(fn ($q) => $q->whereNull('owner_id')->orWhere('status', 'expired'))->each(fn ($p) => ProjectController::erase($p));

        // Anfragen: ohne Kontaktangaben nur so lange wie der Entwurf, erledigte ein halbes Jahr, sonst höchstens ein Jahr
        Inquiry::where(fn ($q) => $q->where('kind', 'selbst')->whereNull('email')->whereNull('phone')->where('created_at', '<', now()->subDays(14)))->orWhere(fn ($q) => $q->where('status', 'erledigt')->where('updated_at', '<', now()->subDays(180)))->orWhere('created_at', '<', now()->subYear())->delete();

        // Zeitkapseln öffnen
        Capsule::with('project.owner')->whereNull('notified_at')->where('opens_at', '<=', now())->get()->groupBy('project_id')->each(function ($c) {
            $p = $c->first()->project;
            $p->owner?->notify(new ServiceMail('Eine Zeitkapsel hat sich geöffnet', [$c->count() === 1 ? 'Heute darf eine Nachricht gelesen werden.' : 'Heute dürfen '.$c->count().' Nachrichten gelesen werden.'], 'Zeitkapsel lesen', route('project', $p).'#zeitkapsel'));
            Capsule::whereIn('id', $c->pluck('id'))->update(['notified_at' => now()]);
        });

        // Angaben zu Unverträglichkeiten 30 Tage nach der Feier entfernen
        Attendee::whereNotNull('dietary')->whereHas('project', fn ($q) => $q->where('event_date', '<', now()->subDays(30)))->update(['dietary' => null]);

        DB::table('light_guests')->where('seen_at', '<', now()->subDay())->delete();

        Export::where('expires_at', '<', now())->each(function ($e) {
            $e->path && MediaPipeline::disk()->delete($e->path);
            $e->delete();
        });
        Upload::where('expires_at', '<', now())->each(function ($u) {
            @unlink(storage_path('app/uploads/'.$u->public_id.'.part'));
            $u->delete();
        });
        // Hängen gebliebene Uploads (z. B. Virenscanner kurz ausgefallen) erneut prüfen
        Media::where('status', 'quarantine')->where('created_at', '<', now()->subDays(2))->update(['status' => 'failed', 'error' => 'Verarbeitung nach mehreren Versuchen abgebrochen']);
        Media::where('status', 'quarantine')->where('created_at', '<', now()->subMinutes(30))->each(fn ($m) => ProcessMedia::dispatch($m->id));
        Media::where('moderation', 'rejected')->whereNotNull('guest_id')->where('updated_at', '<', now()->subDays(30))->each(fn ($m) => MediaPipeline::delete($m));
        Loeschjournal::kuerzen();
        MarketingEvent::where('created_at', '<', now()->subMonths(14))->delete();
        $this->info('Pflege abgeschlossen.');

        return 0;
    }
}
