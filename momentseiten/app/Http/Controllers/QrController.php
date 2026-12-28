<?php

namespace App\Http\Controllers;

use App\Models\Plaque;
use App\Models\Project;
use App\Models\QrTarget;
use App\Services\Access;
use App\Services\Qr;
use App\Support\Audit;
use Illuminate\Http\Request;

class QrController extends Controller
{
    public function index(Project $project)
    {
        Access::authorize('qr', $project);

        return view('projekt.qr', ['project' => $project->load('entitlements'), 'codes' => $project->qrTargets()->with('table')->latest('id')->get(), 'tables' => $project->tables, 'plaketten' => Plaque::where('project_id', $project->id)->get()]);
    }

    public function store(Request $r, Project $project)
    {
        Access::authorize('qr', $project);
        $d = $r->validate(['ziel' => 'required|in:site,play,guestbook,rsvp,upload', 'bezeichnung' => 'nullable|string|max:60', 'je_tisch' => 'boolean']);
        if ($r->boolean('je_tisch')) {
            foreach ($project->tables as $t) {
                $project->qrTargets()->where('table_id', $t->id)->where('target', 'play')->exists() || Qr::create($project, 'play', $t, $t->name);
            }
        } else {
            if ($project->qrTargets()->count() >= 300) {
                throw new \DomainException('Mehr als 300 Codes je Projekt sind nicht vorgesehen.');
            }
            Qr::create($project, $d['ziel'], null, $d['bezeichnung'] ?? null);
        }

        return back()->with('ok', 'Der QR-Code ist angelegt.');
    }

    public function toggle(Project $project, QrTarget $qr)
    {
        Access::authorize('qr', $project);
        abort_unless($qr->project_id === $project->id, 404);
        $qr->update(['revoked_at' => $qr->revoked_at ? null : now()]);
        Audit::log('qr.'.($qr->revoked_at ? 'widerrufen' : 'aktiviert'), $project);

        return back()->with('ok', $qr->revoked_at ? 'Der Code ist abgeschaltet.' : 'Der Code funktioniert wieder.');
    }

    public function download(Project $project, QrTarget $qr, string $format)
    {
        Access::authorize('qr', $project);
        abort_unless($qr->project_id === $project->id, 404);
        $url = Qr::url($qr);
        $bytes = match ($format) {
            'png' => Qr::png($url), 'svg' => Qr::svg($url),
            'trauerkarte' => Qr::pdf('druck.trauerkarte', ['project' => $project, 'url' => $url, 'bild' => Qr::dataUri($url)]),
            default => Qr::pdf('druck.qr', ['project' => $project, 'url' => $url, 'bild' => Qr::dataUri($url), 'label' => $qr->label]),
        };
        $ext = $format === 'trauerkarte' ? 'pdf' : $format;
        $this->verify($bytes, $ext, [$url]);

        return response($bytes, 200, ['Content-Type' => ['png' => 'image/png', 'svg' => 'image/svg+xml', 'pdf' => 'application/pdf'][$ext], 'Content-Disposition' => "attachment; filename=\"qr-$qr->id.$ext\""]);
    }

    public function tableCards(Project $project)
    {
        Access::authorize('qr', $project);
        $codes = $project->qrTargets()->with('table')->whereNotNull('table_id')->whereNull('revoked_at')->orderBy('id')->get();
        if ($codes->isEmpty()) {
            throw new \DomainException('Legt zuerst Tische und Tischcodes an.');
        }
        $pdf = Qr::pdf('druck.tischkarten', ['project' => $project, 'karten' => $codes->map(fn ($q) => ['name' => $q->table->name, 'url' => Qr::url($q), 'bild' => Qr::dataUri(Qr::url($q))])]);
        $this->verify($pdf, 'pdf', $codes->map(fn ($q) => Qr::url($q))->all());

        return response($pdf, 200, ['Content-Type' => 'application/pdf', 'Content-Disposition' => 'attachment; filename="tischkarten.pdf"']);
    }

    /** Jede Druckdatei wird vor der Ausgabe maschinell zurückgelesen. */
    private function verify(string $bytes, string $ext, array $expected): void
    {
        $got = Qr::decode($bytes, $ext);
        if ($got !== null && array_diff($expected, $got)) {
            report(new \RuntimeException('QR-Lesetest fehlgeschlagen: '.$ext));
            throw new \DomainException('Die Druckdatei hat den Lesetest nicht bestanden und wurde nicht ausgegeben. Bitte melden Sie sich bei uns.');
        }
    }

    public function plaque(Request $r, Project $project)
    {
        Access::authorize('qr', $project);
        abort_unless($project->isMemorial(), 404);
        $d = $r->validate(['material' => 'required|in:Edelstahl,Aluminium eloxiert,Acrylglas', 'groesse' => 'required|in:40 × 40 mm,60 × 60 mm,80 × 80 mm', 'gravur' => 'nullable|string|max:80']);
        // Nur Entwurf mit Vorschau: Kauf bleibt gesperrt, bis ein Lieferant geprüft ist.
        Plaque::create(['project_id' => $project->id, 'qr_target_id' => Qr::ensure($project)->id, 'material' => $d['material'], 'size' => $d['groesse'], 'engraving' => $d['gravur'] ?? null]);

        return back()->with('ok', 'Der Entwurf ist gespeichert. Bestellen ist erst möglich, wenn Lieferant, Preis und Lieferzeit geprüft sind.');
    }
}
