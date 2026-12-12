<?php

namespace Tests\Feature;

use App\Filament\Resources\Vouchers\Pages\ListVouchers;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Models\Voucher;
use App\Models\VoucherRedemption;
use App\Support\OrderPaid;
use Database\Seeders\CourseSeeder;
use Filament\Actions\Testing\TestAction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Livewire\Livewire;
use Tests\TestCase;

/** Gutscheine mit Restguthaben: online (Shop und Kurse) und vor Ort, jede Bewegung mit Zeitpunkt. */
class VoucherBalanceTest extends TestCase
{
    use RefreshDatabase;

    private array $contact = ['name' => 'Erika Muster', 'email' => 'erika@example.org', 'consent' => '1', 'agb' => '1'];

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
        config(['ulbrich_admin.mfa_required' => false]);
        $this->seed(CourseSeeder::class);
    }

    private function voucher(float $value = 1000): Voucher
    {
        return Voucher::create(['code' => Voucher::newCode(), 'value' => $value, 'persons' => 1, 'status' => 'bezahlt', 'valid_until' => Voucher::defaultValidUntil()]);
    }

    private function knife(float $price): Product
    {
        return Product::create(['name' => 'Messer '.$price, 'slug' => 'messer-'.(int) $price, 'category' => 'kueche', 'status' => 'aktiv', 'price' => $price, 'stock' => 2, 'weight_g' => 500]);
    }

    public function test_partial_use_in_shop_keeps_rest_for_a_course_and_storno_books_back(): void
    {
        $v = $this->voucher(1000);
        $this->assertSame(1000.0, $v->remaining());

        // 1) Messer für 800 € (Abholung) – Gutschein deckt alles, 200 € bleiben
        $this->post('/warenkorb/hinzufuegen/', ['produkt' => $this->knife(800)->id]);
        $this->post('/kasse/', $this->contact + ['versand' => 'abholung', 'gutschein_code' => strtolower($v->code)])->assertSessionHasNoErrors();
        $knifeOrder = Order::query()->where('type', 'messer')->sole();
        $this->assertSame([800.0, 0.0, 'bezahlt'], [(float) $knifeOrder->voucher_amount, $knifeOrder->totalDue(), $knifeOrder->status]);
        $v->refresh();
        $this->assertSame([200.0, 'bezahlt'], [$v->remaining(), $v->status]);
        $this->assertNotNull(Voucher::usable($v->code), 'Rest bleibt einlösbar');

        // 2) Kurs für 300 € – 200 € angerechnet, 100 € offen, Gutschein leer
        $day = now()->addDays(20)->toDateString();
        $this->post('/warenkorb/hinzufuegen/', ['type' => 'kurs', 'kurs' => 'grundlagenkurs', 'datum' => $day, 'teilnehmer' => 1]);
        $this->post('/kasse/', $this->contact + ['gutschein_code' => $v->code])->assertSessionHasNoErrors();
        $course = Order::query()->where('type', 'kurs')->sole();
        $this->assertSame(200.0, (float) $course->voucher_amount);
        $this->assertSame(round((float) $course->amount - 200, 2), $course->totalDue());
        $v->refresh();
        $this->assertSame([0.0, 'eingeloest'], [$v->remaining(), $v->status]);
        $this->assertNull(Voucher::usable($v->code));

        // 3) Code ohne Guthaben → Fehler
        $this->post('/warenkorb/hinzufuegen/', ['produkt' => $this->knife(50)->id]);
        $this->post('/kasse/', $this->contact + ['versand' => 'abholung', 'gutschein_code' => $v->code])->assertSessionHasErrors('gutschein_code');

        // 4) Kurs storniert → 200 € zurück auf den Code, genau einmal
        $course->update(['status' => 'storniert']);
        $course->update(['status' => 'neu']);
        $course->update(['status' => 'storniert']);
        $v->refresh();
        $this->assertSame([200.0, 'bezahlt'], [$v->remaining(), $v->status]);
        $this->assertSame([800.0, 200.0, -200.0], VoucherRedemption::query()->orderBy('id')->pluck('amount')->map(fn ($a) => (float) $a)->all());
        $this->assertSame([200.0, 0.0, 200.0], VoucherRedemption::query()->orderBy('id')->pluck('balance_after')->map(fn ($a) => (float) $a)->all());
    }

    public function test_paying_the_rest_does_not_touch_the_balance_again(): void
    {
        $v = $this->voucher(100);
        $this->post('/warenkorb/hinzufuegen/', ['produkt' => $this->knife(250)->id]);
        $this->post('/kasse/', $this->contact + ['versand' => 'abholung', 'gutschein_code' => $v->code])->assertSessionHasNoErrors();
        $order = Order::sole();
        $this->assertSame(150.0, $order->totalDue());
        OrderPaid::paid($order, 'ueberweisung');
        $this->assertSame(0.0, $v->refresh()->remaining());
        $this->assertSame(1, VoucherRedemption::count());
    }

    public function test_admin_redeems_on_site_and_sees_history(): void
    {
        $admin = User::factory()->create(['name' => 'Chef']);
        $this->actingAs($admin);
        $v = $this->voucher(1000);

        Livewire::test(ListVouchers::class)
            ->callAction(TestAction::make('einloesen')->table($v), ['amount' => 800, 'note' => 'Damast-Kochmesser vor Ort'])
            ->assertHasNoActionErrors()
            ->assertSee('Restguthaben');
        $v->refresh();
        $this->assertSame([200.0, 'bezahlt'], [$v->remaining(), $v->status]);
        $r = VoucherRedemption::sole();
        $this->assertSame([800.0, $admin->id, 'Damast-Kochmesser vor Ort'], [(float) $r->amount, $r->user_id, $r->note]);

        // mehr als das Restguthaben geht nicht
        Livewire::test(ListVouchers::class)
            ->callAction(TestAction::make('einloesen')->table($v), ['amount' => 250])
            ->assertHasActionErrors(['amount']);
        $this->assertSame(200.0, $v->refresh()->remaining());

        $html = view('filament.voucher-history', ['v' => $v->load('redemptions.order', 'redemptions.user')])->render();
        $this->assertStringContainsString('Damast-Kochmesser vor Ort', $html);
        $this->assertStringContainsString('Chef', $html);
        $this->assertMatchesRegularExpression('/\d{2}\.\d{2}\.\d{4} \d{2}:\d{2}:\d{2}/', $html);

        Livewire::test(ListVouchers::class)->callAction(TestAction::make('verlauf')->table($v))->assertHasNoActionErrors();
    }

    public function test_bought_voucher_starts_with_full_balance(): void
    {
        $this->post('/gutschein/kaufen/', ['kurs' => Voucher::FREE, 'betrag' => '555', 'name' => 'D', 'email' => 'd@example.org', 'consent' => '1', 'agb' => '1'])
            ->assertSessionHasNoErrors();
        $this->assertSame(555.0, Voucher::sole()->remaining());
    }
}
