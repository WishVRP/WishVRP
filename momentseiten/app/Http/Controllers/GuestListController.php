<?php

namespace App\Http\Controllers;

use App\Models\Attendee;
use App\Models\EventPart;
use App\Models\Household;
use App\Models\Project;
use App\Models\Table;
use App\Services\Access;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class GuestListController extends Controller
{
    public function index(Project $project)
    {
        Access::authorize('guests', $project);

        return view('projekt.gaeste', ['project' => $project->load('entitlements'), 'haushalte' => $project->households()->with(['attendees.rsvps'])->orderBy('name')->get(), 'teile' => $project->eventParts]);
    }

    public function household(Request $r, Project $project)
    {
        Access::authorize('guests', $project);
        $d = $r->validate(['name' => 'required|string|max:120', 'personen' => 'required|string|max:1000', 'max' => 'required|integer|between:1,20']);
        $names = array_values(array_filter(array_map('trim', preg_split('/[\n,;]+/', $d['personen']))));
        if ($project->attendees()->count() + count($names) > $project->load('entitlements')->limit('gaeste')) {
            throw new \DomainException('Das Gästelimit eures Pakets ('.$project->limit('gaeste').') wäre überschritten.');
        }
        $code = Str::upper(Str::random(10));
        $h = $project->households()->create(['name' => $d['name'], 'max_guests' => max($d['max'], count($names)), 'code_hash' => hash('sha256', $code), 'code_enc' => $code]);
        foreach ($names as $n) {
            $h->attendees()->create(['project_id' => $project->id, 'name' => mb_substr($n, 0, 120)]);
        }

        return back()->with('ok', 'Der Haushalt ist angelegt.');
    }

    public function removeHousehold(Project $project, Household $household)
    {
        Access::authorize('guests', $project);
        abort_unless($household->project_id === $project->id, 404);
        $household->delete();

        return back();
    }

    public function part(Request $r, Project $project)
    {
        Access::authorize('guests', $project);
        $d = $r->validate(['name' => 'required|string|max:100', 'beginn' => 'nullable|date', 'essen' => 'nullable|string|max:300']);
        $meals = array_values(array_filter(array_map('trim', explode(',', $d['essen'] ?? ''))));
        $project->eventParts()->create(['name' => $d['name'], 'starts_at' => $d['beginn'] ?? null, 'asks_meal' => (bool) $meals, 'meals' => $meals]);

        return back()->with('ok', 'Gespeichert.');
    }

    public function removePart(Project $project, EventPart $part)
    {
        Access::authorize('guests', $project);
        abort_unless($part->project_id === $project->id, 404);
        $part->delete();

        return back();
    }

    public function csv(Project $project)
    {
        Access::authorize('guests', $project);
        $parts = $project->eventParts;
        $safe = fn ($v) => preg_match('/^[=+\-@\t\r]/', (string) $v) ? "'".$v : $v; // keine Formeln in Tabellenprogrammen

        return response()->streamDownload(function () use ($project, $parts, $safe) {
            $o = fopen('php://output', 'w');
            fwrite($o, "\xEF\xBB\xBF");
            fputcsv($o, ['Haushalt', 'Name', 'Tisch', ...$parts->flatMap(fn ($p) => $p->asks_meal ? [$p->name, $p->name.' – Essen'] : [$p->name]), 'Unverträglichkeiten', 'Nachricht'], ';', escape: '');
            foreach ($project->attendees()->with(['household', 'table', 'rsvps'])->orderBy('household_id')->cursor() as $a) {
                $row = [$a->household->name, $a->name, $a->table?->name];
                foreach ($parts as $p) {
                    $x = $a->rsvps->firstWhere('event_part_id', $p->id);
                    $row[] = $x === null ? 'offen' : ($x->attending ? 'ja' : 'nein');
                    $p->asks_meal && $row[] = $x?->meal;
                }
                fputcsv($o, array_map($safe, [...$row, $a->dietary, $a->household->message]), ';', escape: '');
            }
        }, 'gaesteliste.csv', ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    public function tables(Project $project)
    {
        Access::authorize('guests', $project);

        return view('projekt.tische', ['project' => $project->load('entitlements'), 'tische' => $project->tables()->with('attendees')->get(), 'frei' => $project->attendees()->whereNull('table_id')->whereDoesntHave('rsvps', fn ($q) => $q->where('attending', false))->orderBy('name')->get()]);
    }

    public function storeTable(Request $r, Project $project)
    {
        Access::authorize('guests', $project);
        $d = $r->validate(['name' => 'required|string|max:60', 'plaetze' => 'required|integer|between:1,60', 'anzahl' => 'nullable|integer|between:1,40']);
        $n = (int) ($d['anzahl'] ?? 1);
        if ($project->tables()->count() + $n > 80) {
            throw new \DomainException('Mehr als 80 Tische sind nicht vorgesehen.');
        }
        for ($i = 1; $i <= $n; $i++) {
            $project->tables()->firstOrCreate(['name' => $n > 1 ? $d['name'].' '.$i : $d['name']], ['seats' => $d['plaetze'], 'position' => $project->tables()->count()]);
        }

        return back()->with('ok', 'Gespeichert.');
    }

    public function removeTable(Project $project, Table $table)
    {
        Access::authorize('guests', $project);
        abort_unless($table->project_id === $project->id, 404);
        $table->delete();

        return back();
    }

    public function seat(Request $r, Project $project)
    {
        Access::authorize('guests', $project);
        $d = $r->validate(['person' => 'required|integer', 'tisch' => 'nullable|integer']);
        $a = Attendee::where('project_id', $project->id)->findOrFail($d['person']);
        $t = filled($d['tisch'] ?? null) ? $project->tables()->findOrFail($d['tisch']) : null;
        if ($t && $t->id !== $a->table_id && $t->attendees()->count() >= $t->seats) {
            throw new \DomainException("$t->name ist voll.");
        }
        $a->update(['table_id' => $t?->id]);

        return $r->expectsJson() ? response()->json(['ok' => true]) : back();
    }
}
