<?php

namespace App\Http\Controllers;

use App\Models\Project;
use App\Models\User;
use App\Services\Access;
use App\Support\Audit;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password as PasswordRule;

class AuthController extends Controller
{
    public function login() { return view('konto.anmelden'); }

    public function register() { return view('konto.registrieren'); }

    public function forgot() { return view('konto.passwort-vergessen'); }

    public function reset(Request $r, string $token) { return view('konto.passwort-neu', ['token' => $token, 'email' => $r->query('email')]); }

    public function attempt(Request $r)
    {
        $data = $r->validate(['email' => 'required|email', 'password' => 'required|string']);
        if (! Auth::attempt($data, $r->boolean('remember'))) {
            return back()->withInput($r->only('email'))->withErrors(['email' => 'E-Mail oder Passwort stimmen nicht.']);
        }

        return $this->enter($r);
    }

    public function store(Request $r)
    {
        $data = $r->validate(['name' => 'required|string|max:100', 'email' => 'required|email|max:190|unique:users', 'password' => ['required', 'confirmed', PasswordRule::defaults()]]);
        $u = User::create(['email' => Str::lower($data['email'])] + $data);
        $u->sendEmailVerificationNotification();
        Auth::login($u);

        return $this->enter($r);
    }

    /** Sitzung erneuern und anonyme Entwürfe dieses Browsers dem Konto zuordnen. */
    private function enter(Request $r)
    {
        $drafts = array_keys($r->session()->get('entwuerfe', []));
        foreach (Project::whereIn('public_id', $drafts)->get() as $p) {
            if (Access::ownsDraft($r, $p)) {
                $p->update(['owner_id' => Auth::id(), 'draft_token_hash' => null, 'delete_after' => null]);
                Audit::log('entwurf.uebernommen', $p);
            }
        }
        $r->session()->forget('entwuerfe');
        $r->session()->regenerate();
        $staff = Auth::user()->isStaff();

        return redirect()->intended($staff ? '/admin' : '/konto');
    }

    public function logout(Request $r)
    {
        Auth::logout();
        $r->session()->invalidate();
        $r->session()->regenerateToken();

        return redirect('/');
    }

    public function sendReset(Request $r)
    {
        $r->validate(['email' => 'required|email']);
        Password::sendResetLink($r->only('email'));

        return back()->with('ok', 'Falls es ein Konto zu dieser Adresse gibt, ist eine E-Mail unterwegs.');
    }

    public function saveReset(Request $r)
    {
        $r->validate(['token' => 'required', 'email' => 'required|email', 'password' => ['required', 'confirmed', PasswordRule::defaults()]]);
        $st = Password::reset($r->only('email', 'password', 'password_confirmation', 'token'), function (User $u, string $pw) {
            $u->forceFill(['password' => $pw, 'remember_token' => Str::random(60)])->save();
            event(new PasswordReset($u));
        });

        return $st === Password::PASSWORD_RESET ? redirect('/anmelden')->with('ok', 'Das neue Passwort ist gespeichert.') : back()->withErrors(['email' => 'Der Link ist abgelaufen oder ungültig.']);
    }

    public function verify(Request $r, int $id, string $hash)
    {
        abort_unless($r->user()->id === $id && hash_equals(sha1($r->user()->email), $hash), 404);
        $r->user()->hasVerifiedEmail() || $r->user()->markEmailAsVerified();

        return redirect('/konto')->with('ok', 'E-Mail-Adresse bestätigt.');
    }

    public function resend(Request $r)
    {
        $r->user()->hasVerifiedEmail() || $r->user()->sendEmailVerificationNotification();

        return back()->with('ok', 'Die E-Mail ist unterwegs.');
    }
}
