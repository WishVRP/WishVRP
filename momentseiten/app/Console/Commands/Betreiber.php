<?php

namespace App\Console\Commands;

use App\Models\User;
use App\Support\Audit;
use Illuminate\Console\Command;

/** Erstes Betreiberkonto: nur mit Serverzugang möglich, das Passwort wird nie als Argument übergeben. */
class Betreiber extends Command
{
    protected $signature = 'momentseiten:betreiber {email}';

    protected $description = 'Legt ein Betreiberkonto an oder hebt ein bestehendes Konto auf diese Rolle';

    public function handle(): int
    {
        $u = User::where('email', mb_strtolower($this->argument('email')))->first();
        if (! $u) {
            $pw = (string) $this->secret('Passwort (mindestens 12 Zeichen)');
            if (mb_strlen($pw) < 12) {
                $this->error('Das Passwort ist zu kurz.');

                return 1;
            }
            $u = User::create(['name' => 'Betrieb', 'email' => mb_strtolower($this->argument('email')), 'password' => $pw]);
        }
        $u->forceFill(['role' => 'operator', 'email_verified_at' => $u->email_verified_at ?? now()])->save();
        Audit::log('konto.rolle', null, ['konto' => $u->id, 'rolle' => 'operator']);
        $this->info('Fertig. Beim ersten Anmelden unter /admin wird die Authenticator-App eingerichtet.');

        return 0;
    }
}
