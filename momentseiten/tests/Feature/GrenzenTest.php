<?php

namespace Tests\Feature;

use App\Models\Project;
use Tests\TestCase;

class GrenzenTest extends TestCase
{
    /** Viel Arbeit im Editor darf die Registrierung aus demselben Netz nicht sperren. */
    public function test_zugriffsgrenzen_sind_je_adresse_getrennt(): void
    {
        $this->post('/gestalten/eventvault', ['titel' => 'A', 'anlass' => 'hochzeit', 'vorlage' => 'toskana']);
        $p = Project::first();
        foreach (range(1, 15) as $i) {
            $this->putJson("/editor/$p->public_id", ['version' => $i, 'content' => $p->content])->assertOk();
        }
        $this->post('/registrieren', ['name' => 'N', 'email' => 'n@example.test', 'password' => 'einlangespasswort', 'password_confirmation' => 'einlangespasswort'])->assertRedirect();
        $this->assertAuthenticated();
    }

    public function test_anmeldeversuche_werden_begrenzt(): void
    {
        foreach (range(1, 10) as $i) {
            $this->post('/anmelden', ['email' => 'x@example.test', 'password' => 'falsch']);
        }
        $this->post('/anmelden', ['email' => 'x@example.test', 'password' => 'falsch'])->assertStatus(429);
    }
}
