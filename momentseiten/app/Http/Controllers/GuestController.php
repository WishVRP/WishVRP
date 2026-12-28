<?php

namespace App\Http\Controllers;

use App\Models\Favorite;
use App\Models\Guest;
use App\Models\Household;
use App\Models\Project;
use App\Models\QrTarget;
use App\Models\Report;
use App\Models\Rsvp;
use App\Models\Upload;
use App\Services\Access;
use App\Services\MediaPipeline;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class GuestController extends Controller
{
    private function p(Request $r): Project { return $r->attributes->get('project'); }

    /** Kurzadresse: führt ausschließlich zu fest hinterlegten internen Zielen. */
    public function qr(Request $r, string $code)
    {
        $q = QrTarget::with('project')->where('code', $code)->first();
        if (! $q || ! $q->project || $q->revoked_at || $q->expires_at?->isPast()) {
            return response()->view('besucher.qr-ungueltig', ['bekannt' => (bool) $q], $q ? 410 : 404);
        }
        QrTarget::whereKey($q->id)->increment('scans');
        if ($q->table_id) {
            $r->session()->put('tisch.'.$q->project_id, $q->table_id);
        }
        if ($q->target === 'thing') {
            return $q->thing?->visible ? redirect()->to($q->project->siteUrl('ding/'.$q->thing->public_id), 302) : response()->view('besucher.qr-ungueltig', ['bekannt' => true], 410);
        }
        $path = ['site' => '', 'play' => 'mitmachen', 'guestbook' => '#gaestebuch', 'rsvp' => 'rueckmeldung', 'upload' => 'galerie', 'light' => 'licht'][$q->target];

        return redirect()->to(str_starts_with($path, '#') ? $q->project->siteUrl().$path : $q->project->siteUrl($path), 302);
    }

    public function pin(Request $r)
    {
        $p = $this->p($r);
        $r->validate(['pin' => 'required|digits_between:4,8']);
        if (! $p->pin_hash || ! Hash::check($r->pin, $p->pin_hash)) {
            return back()->withErrors(['pin' => 'Diese PIN stimmt nicht.']);
        }
        Access::grantPin($r, $p);

        // Wer über einen Code an einem Gegenstand kam, landet nach der PIN auch dort
        return redirect($r->session()->pull('weiter.'.$p->id, $p->siteUrl()));
    }

    public function show(Request $r) { return view('besucher.seite', ['vorschau' => false]); }

    public function gallery(Request $r)
    {
        $p = $this->p($r);
        abort_unless($p->hasFeature('galerie'), 404);
        $q = $p->media()->with('guest')->where('status', 'ready')->where('moderation', 'approved')->whereNotNull('guest_id')->whereIn('purpose', ['guest'])->where('public_consent', true)->whereIn('kind', ['image', 'video'])->latest('id');
        $fav = $r->attributes->get('guest') ? Favorite::where('guest_id', $r->attributes->get('guest')->id)->pluck('media_id')->all() : [];

        return view('besucher.galerie', ['bilder' => $q->paginate(48), 'favoriten' => $fav]);
    }

    private function guest(Request $r): Guest
    {
        return $r->attributes->get('guest') ?? abort(403, 'Bitte wählt zuerst einen Namen.');
    }

    public function favorite(Request $r, string $media)
    {
        $g = $this->guest($r);
        $m = $this->p($r)->media()->where('public_id', $media)->firstOrFail();
        abort_unless($m->isVisibleToGuests(), 404);
        $f = Favorite::where(['media_id' => $m->id, 'guest_id' => $g->id])->first();
        $f ? $f->delete() : Favorite::insertOrIgnore(['media_id' => $m->id, 'guest_id' => $g->id, 'created_at' => now(), 'updated_at' => now()]);

        return $r->expectsJson() ? response()->json(['fav' => ! $f]) : back();
    }

    /** Gästebuch, Kondolenz, Kerze, Familienbeitrag – immer moderiert. */
    public function entry(Request $r)
    {
        $p = $this->p($r);
        $d = $r->validate(['art' => 'required|in:guestbook,condolence,candle,family', 'name' => 'required|string|max:80', 'text' => 'nullable|string|max:4000', 'medium' => 'nullable|string', 'website' => 'nullable|max:0']);
        $feature = ['guestbook' => 'gaestebuch', 'condolence' => 'kondolenzbuch', 'candle' => 'kerzen', 'family' => 'familienbeitraege'][$d['art']];
        abort_unless($p->hasFeature($feature), 404);
        abort_if($d['art'] === 'family' && ! Access::can('contribute', $p, $r) && ! Access::can('edit', $p, $r), 404);
        $g = $r->attributes->get('guest');
        $m = null;
        if (filled($d['medium'] ?? null)) {
            $m = $p->media()->where('public_id', $d['medium'])->when($g, fn ($q) => $q->where('guest_id', $g->id), fn ($q) => $q->where('user_id', $r->user()->id ?? 0))->firstOrFail();
        }
        if ($d['art'] !== 'candle' && blank($d['text'] ?? null) && ! $m) {
            return back()->withInput()->withErrors(['text' => 'Bitte schreibt etwas oder fügt eine Aufnahme hinzu.']);
        }
        if ($p->entries()->count() >= 5000) {
            throw new \DomainException('Das Buch ist voll.');
        }
        $p->entries()->create(['guest_id' => $g?->id, 'user_id' => $r->user()?->id, 'media_id' => $m?->id, 'kind' => $d['art'], 'name' => $d['name'], 'text' => $d['text'] ?? null]);

        return back()->with('ok', $p->isMemorial() ? 'Danke. Ihr Beitrag erscheint, sobald die Angehörigen ihn freigegeben haben.' : 'Danke! Euer Beitrag erscheint nach der Freigabe.');
    }

    private function household(Request $r, Project $p): ?Household
    {
        $code = Str::upper(preg_replace('/\s+/', '', (string) ($r->input('code') ?? $r->session()->get('haushalt.'.$p->id))));
        $h = $code ? $p->households()->with('attendees.rsvps')->where('code_hash', hash('sha256', $code))->first() : null;
        $h && $r->session()->put('haushalt.'.$p->id, $code);

        return $h;
    }

    public function rsvp(Request $r)
    {
        $p = $this->p($r);
        abort_unless($p->hasFeature('rsvp'), 404);
        $h = $this->household($r, $p);
        if (! $h && $r->filled('code')) {
            $r->session()->now('codefehler', true);
        }

        return view('besucher.rueckmeldung', ['haushalt' => $h, 'teile' => $p->eventParts, 'frist' => $this->deadline($p)]);
    }

    private function deadline(Project $p): ?Carbon
    {
        $s = collect($p->publishedRevision->content['sections'])->firstWhere('type', 'rueckmeldung');

        return filled($s['data']['frist'] ?? null) ? Carbon::parse($s['data']['frist'])->endOfDay() : null;
    }

    public function saveRsvp(Request $r)
    {
        $p = $this->p($r);
        abort_unless($p->hasFeature('rsvp'), 404);
        $h = $this->household($r, $p) ?? abort(404);
        if ($this->deadline($p)?->isPast()) {
            throw new \DomainException('Die Antwortfrist ist abgelaufen. Bitte meldet euch direkt bei den Gastgebenden.');
        }
        $r->validate(['zusage' => 'array', 'essen' => 'array', 'essen.*.*' => 'nullable|string|max:100', 'unvertraeglichkeit' => 'array', 'unvertraeglichkeit.*' => 'nullable|string|max:300', 'begleitung' => 'nullable|string|max:120', 'nachricht' => 'nullable|string|max:1000',
            'einwilligung' => collect($r->input('unvertraeglichkeit', []))->filter()->isNotEmpty() ? 'accepted' : 'nullable'], ['einwilligung.accepted' => 'Für Angaben zu Unverträglichkeiten brauchen wir eure Zustimmung.']);
        DB::transaction(function () use ($r, $p, $h) {
            Household::whereKey($h->id)->lockForUpdate()->first();
            if ($r->filled('begleitung')) {
                if ($h->attendees()->count() >= $h->max_guests) {
                    throw new \DomainException('Für diese Einladung sind keine weiteren Personen vorgesehen.');
                }
                $h->attendees()->create(['project_id' => $p->id, 'name' => $r->begleitung]);
            }
            foreach ($h->attendees()->get() as $a) {
                foreach ($p->eventParts as $t) {
                    $v = $r->input("zusage.$a->id.$t->id");
                    if ($v === null) {
                        continue;
                    }
                    $meal = $r->input("essen.$a->id.$t->id");
                    Rsvp::updateOrCreate(['attendee_id' => $a->id, 'event_part_id' => $t->id], ['attending' => $v === 'ja', 'meal' => $v === 'ja' && in_array($meal, $t->meals, true) ? $meal : null]);
                }
                $a->update(['dietary' => $r->input("unvertraeglichkeit.$a->id") ?: null]);
            }
            $h->update(['responded_at' => now(), 'message' => $r->input('nachricht')]);
        });

        return back()->with('ok', 'Danke, eure Antwort ist gespeichert. Ihr könnt sie bis zur Frist ändern.');
    }

    public function capsule(Request $r)
    {
        $p = $this->p($r);
        abort_unless($p->hasFeature('zeitkapsel'), 404);
        $d = $r->validate(['name' => 'required|string|max:80', 'text' => 'required|string|max:4000', 'oeffnen' => 'required|date|after:tomorrow']);
        if (Carbon::parse($d['oeffnen'])->gt($p->expires_at)) {
            throw new \DomainException('Das Öffnungsdatum muss innerhalb der gebuchten Laufzeit liegen, also vor dem '.$p->expires_at->format('d.m.Y').'.');
        }
        $p->capsules()->create(['guest_id' => $r->attributes->get('guest')?->id, 'name' => $d['name'], 'text' => $d['text'], 'opens_at' => $d['oeffnen']]);

        return back()->with('ok', 'Eure Nachricht liegt sicher in der Zeitkapsel.');
    }

    public function report(Request $r)
    {
        $p = $this->p($r);
        $d = $r->validate(['nachricht' => 'required|string|max:2000', 'email' => 'nullable|email', 'medium' => 'nullable|string', 'art' => 'required|in:meldung,loeschanfrage']);
        $m = filled($d['medium'] ?? null) ? $p->media()->where('public_id', $d['medium'])->first() : null;
        Report::create(['project_id' => $p->id, 'media_id' => $m?->id, 'kind' => $d['art'], 'email' => $d['email'] ?? null, 'message' => $d['nachricht']]);
        // Gemeldete Bilder verschwinden bis zur Prüfung
        $m && $m->guest_id && $m->update(['moderation' => 'pending']);

        return back()->with('ok', 'Danke für den Hinweis. Wir prüfen ihn.');
    }

    public function upload(Request $r)
    {
        $p = $this->p($r);
        abort_unless($p->hasFeature('gastuploads') || $p->hasFeature('gaestebuch'), 404);
        $g = $this->guest($r);
        $d = $r->validate(['key' => 'required|string|max:80', 'name' => 'required|string|max:255', 'size' => 'required|integer|min:1', 'consent' => 'required|boolean', 'purpose' => 'required|in:guest,guestbook,submission']);
        $u = MediaPipeline::begin($p, $d['key'], $d['name'], $d['size'], ['purpose' => $d['purpose'] === 'submission' ? 'guest' : $d['purpose'], 'consent' => $d['consent']], $g);

        return response()->json(MediaController::state($u, $r));
    }

    public function uploadStatus(Request $r, string $upload)
    {
        $u = Upload::with('media')->where('public_id', $upload)->where('project_id', $this->p($r)->id)->where('guest_id', $this->guest($r)->id)->firstOrFail();

        return response()->json(MediaController::state($u, $r));
    }
}
