<?php

namespace App\Http\Controllers;

use App\Models\Invitation;
use App\Models\Membership;
use App\Models\Project;
use App\Notifications\ServiceMail;
use App\Services\Access;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Str;

class TeamController extends Controller
{
    public function index(Project $project)
    {
        Access::authorize('team', $project);

        return view('projekt.team', ['project' => $project->load(['memberships.user', 'entitlements']), 'einladungen' => $project->invitations()->whereNull('accepted_at')->whereNull('revoked_at')->where('expires_at', '>', now())->get()]);
    }

    public function invite(Request $r, Project $project)
    {
        Access::authorize('team', $project);
        $d = $r->validate(['email' => 'required|email|max:190', 'rolle' => 'required|in:manager,moderator,family,owner']);
        $transfer = $d['rolle'] === 'owner';
        if (! $transfer && in_array($d['rolle'], ['manager', 'moderator'], true)) {
            $n = $project->memberships()->whereIn('role', ['manager', 'moderator'])->count() + 1;
            if ($n >= $project->load('entitlements')->limit('verwalter')) {
                throw new \DomainException('Das gebuchte Paket erlaubt keine weiteren Verwalter.');
            }
        }
        $token = Str::random(48);
        Invitation::create(['project_id' => $project->id, 'email' => Str::lower($d['email']), 'role' => $d['rolle'], 'purpose' => $transfer ? 'transfer' : 'member', 'token_hash' => hash('sha256', $token), 'expires_at' => now()->addDays(14)]);
        Notification::route('mail', $d['email'])->notify(new ServiceMail($transfer ? 'Übergabe einer Seite' : 'Einladung zu einer Seite', [
            $r->user()->name.($transfer ? ' möchte Ihnen die Verwaltung der Seite „' : ' lädt Sie zur Seite „').$project->title.'“ '.($transfer ? 'übergeben.' : 'ein.'), 'Der Link gilt 14 Tage und nur für diese E-Mail-Adresse.',
        ], $transfer ? 'Übergabe ansehen' : 'Einladung ansehen', url('/einladung/'.$token)));
        Audit::log($transfer ? 'uebergabe.angeboten' : 'einladung.versandt', $project, ['rolle' => $d['rolle']]);

        return back()->with('ok', 'Die Einladung ist unterwegs.');
    }

    private function find(Request $r, string $token): Invitation
    {
        $i = Invitation::with('project')->where('token_hash', hash('sha256', $token))->whereNull('accepted_at')->whereNull('revoked_at')->where('expires_at', '>', now())->firstOrFail();
        abort_unless($i->email === Str::lower($r->user()->email) && $r->user()->hasVerifiedEmail(), 403, 'Bitte melden Sie sich mit der eingeladenen und bestätigten E-Mail-Adresse an.');

        return $i;
    }

    public function invitation(Request $r, string $token) { return view('konto.einladung', ['i' => $this->find($r, $token), 'token' => $token]); }

    public function accept(Request $r, string $token)
    {
        $i = $this->find($r, $token);
        DB::transaction(function () use ($i, $r) {
            $i->update(['accepted_at' => now()]);
            $p = $i->project;
            if ($i->purpose === 'transfer') {
                $old = $p->owner_id;
                $p->memberships()->where('user_id', $r->user()->id)->delete();
                $p->update(['owner_id' => $r->user()->id]);
                // Bisherige Person verliert die Verwaltung und behält Lesezugang
                $old && Membership::updateOrCreate(['project_id' => $p->id, 'user_id' => $old], ['role' => 'family']);
                Audit::log('uebergabe.bestaetigt', $p);
            } elseif ($p->owner_id !== $r->user()->id) {
                Membership::updateOrCreate(['project_id' => $p->id, 'user_id' => $r->user()->id], ['role' => $i->role]);
            }
        });

        return redirect('/konto')->with('ok', 'Willkommen! Die Seite steht jetzt in Ihrem Konto.');
    }

    public function revoke(Project $project, Invitation $invitation)
    {
        Access::authorize('team', $project);
        abort_unless($invitation->project_id === $project->id, 404);
        $invitation->update(['revoked_at' => now()]);

        return back()->with('ok', 'Die Einladung ist widerrufen.');
    }

    public function remove(Project $project, Membership $membership)
    {
        Access::authorize('team', $project);
        abort_unless($membership->project_id === $project->id, 404);
        $membership->delete();
        Audit::log('mitglied.entfernt', $project);

        return back()->with('ok', 'Der Zugang ist entfernt.');
    }

    public function legacy(Request $r, Project $project)
    {
        Access::authorize('team', $project);
        $project->update(['legacy_contact' => $r->validate(['nachlass' => 'nullable|email|max:190'])['nachlass'] ?? null]);

        return back()->with('ok', 'Der Nachlasskontakt ist gespeichert.');
    }
}
