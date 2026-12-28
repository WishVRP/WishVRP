<?php

namespace Tests;

use App\Models\Entitlement;
use App\Models\Guest;
use App\Models\Order;
use App\Models\Project;
use App\Models\User;
use App\Services\Access;
use App\Services\MediaPipeline;
use App\Services\Payments;
use App\Services\Publisher;
use App\Support\Pricing;
use App\Support\Sections;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

abstract class TestCase extends BaseTestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Pricing::flush();
        Storage::fake('medien');
        $this->withoutVite();
    }

    protected function user(string $role = 'customer'): User
    {
        $u = User::factory()->create();
        $u->forceFill(['role' => $role])->save();

        return $u;
    }

    protected function project(?User $owner = null, ?string $product = null, string $brand = 'eventvault', bool $live = false): Project
    {
        $em = $brand === 'evermemory';
        $p = Project::create(['brand' => $brand, 'occasion' => $em ? 'mensch' : 'hochzeit', 'title' => 'Testseite', 'owner_id' => $owner?->id,
            'content' => Sections::default($brand, $em ? 'mensch' : 'hochzeit', $em ? 'leinen' : 'editorial', 'Testseite')]);
        if ($product) {
            $x = Pricing::product($product);
            Entitlement::create(['project_id' => $p->id, 'product' => $product, 'features' => $x['features'], 'limits' => $x['limits'], 'paid_value' => $x['preis'], 'starts_at' => now()->subMinute(), 'expires_at' => now()->addYear()]);
            $p->update(['expires_at' => now()->addYear()]);
        }
        if ($live) {
            Publisher::publish($p->fresh());
            $p->update(['visibility' => 'link']);
        }

        return $p->fresh();
    }

    protected function pay(User $u, Project $p, array $products, array $opt = []): Order
    {
        $o = Payments::order($u, $p, $products, $opt);
        $o->status === 'pending' && Payments::handle('test', Str::uuid()->toString(), 'paid', $o, $o->total, now());

        return $o->fresh();
    }

    protected function guest(Project $p, string $alias = 'Gast', ?int $team = null): Guest { return Access::createGuest($p, $alias, $team); }

    /** Anfrage als bestimmter Gast mit eigenem Cookie. @return array{0: Guest, 1: array<string,string>} */
    protected function guestCookie(Project $p, string $alias = 'Gast'): array
    {
        $t = Str::random(48);
        $g = $p->guests()->create(['alias' => $alias, 'token_hash' => hash('sha256', $t)]);

        return [$g, ['gast_'.$p->public_id => $t]];
    }

    protected function image(int $w = 80, int $h = 60): string
    {
        $f = tempnam(sys_get_temp_dir(), 'ms');
        $i = imagecreatetruecolor($w, $h);
        imagefill($i, 0, 0, imagecolorallocate($i, random_int(0, 255), 90, 120));
        imagejpeg($i, $f);

        return $f;
    }

    protected function media(Project $p, ?Guest $g = null, bool $consent = true)
    {
        return MediaPipeline::intake($this->image(), $p, 'bild.jpg', $g ? 'guest' : 'site', $g?->id, $consent)->refresh();
    }
}
