<?php

namespace Tests\Feature;

use App\Models\CalendarBlock;
use App\Models\DiscountCode;
use App\Models\Order;
use Database\Seeders\CourseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

/** Upgrade-Angebot im Warenkorb: nächsthöherer Kurs am selben Tag mit Rabatt, Position wird getauscht. */
class CourseUpgradeTest extends TestCase
{
    use RefreshDatabase;

    private array $contact = ['name' => 'Erika Muster', 'email' => 'erika@example.org', 'consent' => '1', 'agb' => '1'];

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
        config(['ulbrich.booking.upgrade' => ['enabled' => true, 'percent' => 10]]);
        $this->seed(CourseSeeder::class);
    }

    public function test_default_upgrade_discount_is_five_percent(): void
    {
        $file = require base_path('config/ulbrich.php');
        $this->assertSame(5, $file['booking']['upgrade']['percent']);
    }

    private function addCourse(string $slug, string $day, int $persons = 1): void
    {
        $this->post('/warenkorb/hinzufuegen/', ['type' => 'kurs', 'kurs' => $slug, 'datum' => $day, 'teilnehmer' => $persons])->assertSessionHasNoErrors();
    }

    public function test_offer_upgrade_swaps_course_and_order_carries_discount(): void
    {
        $day = now()->addDays(20)->toDateString();
        $this->addCourse('klingenkurs', $day, 2);

        $this->get('/warenkorb/')->assertOk()->assertSee('Upgrade · 10 % Rabatt')->assertSee('Klingenkurs „Alternativ“', false)
            ->assertSee('450,00 €');   // 500 € − 10 %

        $key = array_key_first(session('cart'));
        $this->post('/warenkorb/upgrade/', ['key' => $key])->assertRedirect('/warenkorb/')->assertSessionHas('cart_upgraded');
        $cart = session('cart');
        $this->assertCount(1, $cart);
        $row = array_values($cart)[0];
        $this->assertSame(['klingenkurs-alternativ', $day, 2, 10], [$row['course'], $row['date'], $row['persons'], $row['upgrade']]);
        $this->get('/warenkorb/')->assertSee('Upgrade-Rabatt 10 %')->assertSee('900,00 €')->assertDontSee('Upgrade · 10 % Rabatt');   // kein zweites Upgrade

        // Rabattcode wird auf den Upgrade-Kurs nicht zusätzlich angewendet
        DiscountCode::create(['code' => 'ALLE10', 'type' => 'percent', 'percent' => 10, 'scope' => 'alles']);
        $this->post('/kasse/', $this->contact + ['discount_code' => 'ALLE10'])->assertSessionHasNoErrors();
        $o = Order::sole();
        $this->assertSame([900.0, 'UPGRADE', 10, 100.0], [(float) $o->amount, $o->discount_code, (int) $o->discount_percent, (float) $o->discount_amount]);
        $this->assertSame('klingenkurs-alternativ', $o->course->slug);
    }

    public function test_no_offer_when_day_is_blocked_for_longer_course_or_disabled(): void
    {
        // Klingenkurs Alternativ (1 Tag) → Damast-Messerkurs (2 Tage): Folgetag gesperrt → kein Angebot
        $day = now()->addDays(20)->startOfDay();
        CalendarBlock::create(['date' => $day->copy()->addDay()]);
        $this->addCourse('klingenkurs-alternativ', $day->toDateString());
        $this->get('/warenkorb/')->assertDontSee('Upgrade ·');
        $key = array_key_first(session('cart'));
        $this->post('/warenkorb/upgrade/', ['key' => $key])->assertSessionHasErrors('cart');

        config(['ulbrich.booking.upgrade.enabled' => false]);
        $this->addCourse('grundlagenkurs', now()->addDays(30)->toDateString());
        $this->get('/warenkorb/')->assertDontSee('Upgrade ·');
    }

    public function test_top_course_has_no_offer_and_checkout_page_shows_offer(): void
    {
        $this->addCourse('damast-premium-kurs', now()->addDays(25)->toDateString());
        $this->get('/warenkorb/')->assertDontSee('Upgrade ·');

        $this->post('/warenkorb/aendern/', ['key' => array_key_first(session('cart')), 'menge' => 0]);
        $this->addCourse('grundlagenkurs', now()->addDays(25)->toDateString());
        $this->get('/kasse/')->assertOk()->assertSee('Upgrade auf Klingenkurs')->assertSee('name="zurueck" value="/kasse/"', false);
    }
}
