<?php

namespace Tests\Feature;

use App\Filament\Resources\DiscountCodes\Pages\ListDiscountCodes;
use App\Mail\CustomerUpdateMail;
use App\Mail\DiscountCodeMail;
use App\Models\Course;
use App\Models\DiscountCode;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use App\Support\Invoice;
use App\Support\OrderPaid;
use Database\Seeders\CourseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Livewire\Livewire;
use Tests\TestCase;

class CartCheckoutTest extends TestCase
{
    use RefreshDatabase;

    private array $contact = ['name' => 'Erika Muster', 'email' => 'erika@example.org', 'consent' => '1', 'agb' => '1'];

    private array $address = ['versand' => 'versand', 'country_code' => 'DE', 'street' => 'Musterweg 1', 'postal_code' => '74196', 'city' => 'Neuenstadt'];

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
        config(['ulbrich.tax_mode' => 'regular']);
        $this->seed(CourseSeeder::class);
    }

    private function product(string $name, float $price, int $stock = 3): Product
    {
        return Product::create(['name' => $name, 'slug' => \Illuminate\Support\Str::slug($name), 'category' => 'kueche', 'status' => 'aktiv', 'price' => $price, 'stock' => $stock, 'weight_g' => 800]);
    }

    private function courseDay(int $days = 20): string
    {
        return now()->addDays($days)->toDateString();
    }

    public function test_product_into_cart_and_checkout_by_bank_transfer(): void
    {
        $a = $this->product('Kochmesser Eiche', 200);
        $b = $this->product('Brotmesser Nuss', 150);
        $this->get($a->url())->assertSee('In den Warenkorb');
        $this->post('/warenkorb/hinzufuegen/', ['produkt' => $a->id, 'menge' => 2])->assertRedirect('/warenkorb/');
        $this->post('/warenkorb/hinzufuegen/', ['produkt' => $b->id]);
        $this->get('/warenkorb/')->assertOk()->assertSee('Kochmesser Eiche')->assertSee('550,00 €')->assertSee('Zur Kasse');
        $this->get('/')->assertSee('cart-link__count', false);

        $this->get('/kasse/')->assertOk()->assertSee('Zahlungspflichtig bestellen')->assertSee('bald verfügbar');
        $this->post('/kasse/', $this->contact + $this->address)->assertRedirect('/kasse/');

        $o = Order::query()->sole();
        $this->assertSame('messer', $o->type);
        $this->assertSame('ueberweisung', $o->payment_method);
        $this->assertSame('550.00', $o->amount);
        $this->assertSame(3, (int) $o->quantity);
        $this->assertCount(2, $o->items);
        $this->assertNull($o->product_id);
        $this->assertGreaterThan(0, (float) $o->shipping_amount);
        Mail::assertSent(CustomerUpdateMail::class, fn ($m) => $m->kind === 'eingang');
        $this->assertSame([], session('cart', []));
        $this->get('/kasse/')->assertSee('Danke für deine Bestellung');   // Flash noch einmal sichtbar nach Redirect
        $html = (new CustomerUpdateMail($o, 'eingang'))->render();
        $this->assertStringContainsString('Brotmesser Nuss', $html);
        $this->assertStringContainsString('Kochmesser Eiche</b> × 2', $html);

        // Zahlung erhalten → Lager je Artikel, Rechnung je Position
        OrderPaid::paid($o->fresh(), 'ueberweisung');
        $this->assertSame(1, $a->fresh()->stock);
        $this->assertSame(2, $b->fresh()->stock);
        $doc = Invoice::data($o->fresh());
        $this->assertSame(['Kochmesser Eiche', 'Brotmesser Nuss'], array_slice(array_column($doc['lines'], 'text'), 0, 2));
        $this->assertEqualsWithDelta(550 + (float) $o->shipping_amount, $doc['gross'], 0.01);
    }

    public function test_course_goes_through_cart_and_creates_its_own_order(): void
    {
        $knife = $this->product('Kochmesser Eiche', 200);
        $day = $this->courseDay();
        $this->post('/warenkorb/hinzufuegen/', ['type' => 'kurs', 'kurs' => 'grundlagenkurs', 'datum' => $day, 'teilnehmer' => 2])->assertRedirect('/warenkorb/');
        $this->post('/warenkorb/hinzufuegen/', ['produkt' => $knife->id]);
        $this->get('/kasse/')->assertSee('Kursbedingungen', false)->assertSee('Gutscheincode (optional)');

        $code = DiscountCode::create(['code' => 'ALLE10', 'type' => 'percent', 'percent' => 10, 'scope' => 'alles', 'max_uses' => 1]);
        $this->post('/kasse/', $this->contact + $this->address + ['discount_code' => 'alle10'])->assertSessionHasNoErrors();

        $kurs = Order::query()->where('type', 'kurs')->sole();
        $shop = Order::query()->where('type', 'messer')->sole();
        $this->assertSame($day, $kurs->course_start->toDateString());
        $this->assertSame(2, (int) $kurs->participants);
        $this->assertSame('540.00', $kurs->amount);   // 2 × 300 − 10 %
        $this->assertSame('180.00', $shop->amount);   // 200 − 10 %
        $this->assertSame(1, $code->fresh()->uses, 'eine Bestellung = eine Nutzung');
        $this->assertNotNull($code->fresh()->redeemed_at);

        // Tag ist jetzt belegt: zweiter Versuch landet mit Hinweis im Warenkorb
        $this->post('/warenkorb/hinzufuegen/', ['type' => 'kurs', 'kurs' => 'grundlagenkurs', 'datum' => $day, 'teilnehmer' => 1])->assertSessionHasErrors('datum');
    }

    public function test_euro_code_applies_once_and_scope_and_minimum_are_checked(): void
    {
        $knife = $this->product('Kochmesser Eiche', 200);
        DiscountCode::create(['code' => 'KURS20', 'type' => 'percent', 'percent' => 20, 'scope' => 'kurse', 'max_uses' => null]);
        DiscountCode::create(['code' => 'MIN500', 'type' => 'amount', 'amount' => 50, 'scope' => 'alles', 'min_order' => 500, 'max_uses' => null]);
        $euro = DiscountCode::create(['code' => 'EURO25', 'type' => 'amount', 'amount' => 25, 'scope' => 'alles', 'max_uses' => null]);

        $this->post('/warenkorb/hinzufuegen/', ['produkt' => $knife->id]);
        $this->post('/kasse/', $this->contact + $this->address + ['discount_code' => 'KURS20'])->assertSessionHasErrors('discount_code');
        $this->post('/kasse/', $this->contact + $this->address + ['discount_code' => 'MIN500'])->assertSessionHasErrors('discount_code');
        $this->post('/kasse/', $this->contact + $this->address + ['discount_code' => 'EURO25'])->assertSessionHasNoErrors();

        $o = Order::query()->sole();
        $this->assertSame('175.00', $o->amount);
        $this->assertSame('25.00', $o->discount_amount);
        $this->assertNull($o->discount_percent);
        $this->assertSame(1, $euro->fresh()->uses);
        $this->assertNull($euro->fresh()->redeemed_at, 'unbegrenzt einlösbar');
        $lines = array_column(Invoice::data($o)['lines'], 'text');
        $this->assertContains('Rabatt (Code EURO25)', $lines);
    }

    public function test_code_bound_to_email_and_used_up_codes(): void
    {
        $knife = $this->product('Kochmesser Eiche', 200);
        DiscountCode::create(['code' => 'NUR-ERIKA', 'percent' => 15, 'email' => 'Erika@Example.org', 'max_uses' => 1, 'uses' => 0]);
        DiscountCode::create(['code' => 'WEG', 'percent' => 15, 'max_uses' => 1, 'uses' => 1]);
        $this->post('/warenkorb/hinzufuegen/', ['produkt' => $knife->id]);
        $this->post('/kasse/', array_merge($this->contact, ['email' => 'jemand@example.org']) + $this->address + ['discount_code' => 'NUR-ERIKA'])->assertSessionHasErrors('discount_code');
        $this->assertSame(0, Order::query()->count());
        $this->post('/kasse/', $this->contact + $this->address + ['discount_code' => 'NUR-ERIKA'])->assertSessionHasNoErrors();
        $this->assertSame('170.00', Order::query()->sole()->amount);
        $this->post('/warenkorb/hinzufuegen/', ['produkt' => $knife->id]);
        $this->post('/kasse/', $this->contact + $this->address + ['discount_code' => 'WEG'])->assertSessionHasErrors('discount_code');
    }

    public function test_cart_quantity_change_remove_and_unavailable_items(): void
    {
        $knife = $this->product('Kochmesser Eiche', 200, 2);
        $this->post('/warenkorb/hinzufuegen/', ['produkt' => $knife->id, 'menge' => 5]);
        $this->assertSame(2, session('cart')['p'.$knife->id]['qty'], 'nie mehr als Lagerbestand');
        $this->post('/warenkorb/aendern/', ['key' => 'p'.$knife->id, 'menge' => 1]);
        $this->assertSame(1, session('cart')['p'.$knife->id]['qty']);
        $knife->update(['stock' => 0]);
        $this->get('/warenkorb/')->assertSee('Leider nicht mehr verfügbar');
        $this->post('/kasse/', $this->contact + $this->address)->assertRedirect('/warenkorb/');
        $this->assertSame(0, Order::query()->count());
        $this->post('/warenkorb/aendern/', ['key' => 'p'.$knife->id, 'menge' => 0]);
        $this->get('/warenkorb/')->assertSee('Dein Warenkorb ist noch leer');
    }

    public function test_admin_creates_generates_and_sends_codes(): void
    {
        config(['ulbrich_admin.mfa_required' => false]);
        $this->actingAs(User::factory()->create());

        Livewire::test(ListDiscountCodes::class)
            ->callAction('create', ['code' => 'sommer-25', 'max_uses' => null, 'type' => 'amount', 'amount' => 25, 'scope' => 'shop', 'label' => 'Sommeraktion'])
            ->assertHasNoActionErrors();
        $c = DiscountCode::query()->where('code', 'SOMMER-25')->sole();
        $this->assertSame('verwaltung', $c->source);
        $this->assertSame('25,00 €', $c->valueLabel());
        $this->assertNull($c->max_uses);

        Livewire::test(ListDiscountCodes::class)
            ->callAction('mehrere', ['count' => 5, 'prefix' => 'GEWINN', 'type' => 'percent', 'percent' => 15, 'scope' => 'alles', 'label' => 'Gewinnspiel'])
            ->assertHasNoActionErrors();
        $this->assertSame(5, DiscountCode::query()->where('code', 'like', 'GEWINN-%')->where('max_uses', 1)->where('percent', 15)->count());

        Livewire::test(ListDiscountCodes::class)
            ->callTableAction('senden', $c, ['to' => 'gewinner@example.org', 'name' => 'Max', 'note' => 'Glückwunsch!'])
            ->assertHasNoTableActionErrors();
        Mail::assertSent(DiscountCodeMail::class, fn ($m) => $m->hasTo('gewinner@example.org'));
        $this->assertNotNull($c->fresh()->sent_at);
        $text = (new DiscountCodeMail($c, 'Max', 'Glückwunsch!'))->render();
        $this->assertStringContainsString('SOMMER-25', $text);
        $this->assertStringContainsString('Nur Shop', $text);
    }

    public function test_admin_sees_booked_course_day_and_mail_errors(): void
    {
        config(['ulbrich_admin.mfa_required' => false]);
        $this->actingAs(User::factory()->create());
        $day = $this->courseDay(30);
        $this->post('/warenkorb/hinzufuegen/', ['type' => 'kurs', 'kurs' => 'grundlagenkurs', 'datum' => $day, 'teilnehmer' => 1]);
        $this->post('/kasse/', $this->contact)->assertSessionHasNoErrors();
        $o = Order::query()->sole();
        $this->assertSame(1, $o->notes()->where('body', 'like', 'E-Mail an erika@example.org%')->count(), 'Eingangsbestätigung protokolliert');

        Livewire::test(\App\Filament\Resources\Orders\Pages\EditOrder::class, ['record' => $o->getRouteKey()])
            ->assertFormFieldExists('course_start')
            ->assertFormSet(['course_start' => $day]);
        Livewire::test(\App\Filament\Resources\Orders\Pages\ListOrders::class)->assertSee(\Illuminate\Support\Carbon::parse($day)->format('d.m.Y'));

        // Versandfehler steht als Notiz am Vorgang
        Mail::shouldReceive('to')->andThrow(new \RuntimeException('Failed to authenticate on SMTP server'));
        \App\Support\CustomerMail::send($o, 'eingang');
        $this->assertTrue($o->notes()->where('body', 'like', '%NICHT gesendet%Failed to authenticate%')->exists());
    }

    public function test_payment_overview_after_checkout_and_by_link(): void
    {
        config(['ulbrich.bank' => ['holder' => 'Andreas Ulbrich', 'iban' => 'DE02 1203 0000 0000 2020 51', 'bic' => null, 'name' => null]]);
        $this->post('/warenkorb/hinzufuegen/', ['type' => 'kurs', 'kurs' => 'grundlagenkurs', 'datum' => $this->courseDay(25), 'teilnehmer' => 2]);
        $this->post('/kasse/', $this->contact)->assertRedirect('/kasse/');
        $this->get('/kasse/')->assertSee('Zahlungsübersicht mit Bankdaten öffnen');
        $o = Order::query()->sole();
        $this->get('/zahlung/uebersicht/')->assertOk()->assertSee('DE02 1203 0000 0000 2020 51')->assertSee($o->number)->assertSee('600,00 €')->assertSee('Drucken');

        // fremde Sitzung ohne Link: nichts sichtbar; mit persönlichem Link aus der E-Mail: sichtbar
        $this->flushSession();
        $this->get('/zahlung/uebersicht/')->assertDontSee('DE02 1203')->assertSee('nicht (mehr) verfügbar');
        $this->get('/zahlung/uebersicht/?t='.$o->manage_token)->assertSee('DE02 1203 0000 0000 2020 51');
        $this->assertStringContainsString('/zahlung/uebersicht/?t='.$o->manage_token, (new CustomerUpdateMail($o, 'eingang'))->render());
    }

    public function test_online_payment_for_whole_cart_when_enabled(): void
    {
        $this->get('/kasse/');   // ohne Stripe
        $knife = $this->product('Kochmesser Eiche', 200);
        $this->post('/warenkorb/hinzufuegen/', ['produkt' => $knife->id]);
        $this->get('/kasse/')->assertSee('bald verfügbar');
        // Online gewählt, aber nicht freigeschaltet → Überweisung
        $this->post('/kasse/', $this->contact + $this->address + ['zahlung' => 'online'])->assertRedirect('/kasse/');
        $this->assertSame('ueberweisung', Order::query()->sole()->payment_method);

        config(['services.stripe.secret' => 'sk_test_x', 'services.stripe.webhook_secret' => 'whsec_test']);
        \Illuminate\Support\Facades\Http::fake(['api.stripe.com/*' => \Illuminate\Support\Facades\Http::response(['id' => 'cs_cart_1', 'url' => 'https://checkout.stripe.com/c/pay/cs_cart_1'])]);
        $this->post('/warenkorb/hinzufuegen/', ['produkt' => $knife->id]);
        $day = $this->courseDay(22);
        $this->post('/warenkorb/hinzufuegen/', ['type' => 'kurs', 'kurs' => 'grundlagenkurs', 'datum' => $day, 'teilnehmer' => 1]);
        $this->get('/kasse/')->assertDontSee('bald verfügbar')->assertSee('value="online"', false);
        $before = count(Mail::sent(CustomerUpdateMail::class));
        $this->post('/kasse/', $this->contact + $this->address + ['zahlung' => 'online'])->assertRedirect('https://checkout.stripe.com/c/pay/cs_cart_1');

        $orders = Order::query()->where('stripe_session_id', 'cs_cart_1')->get();
        $this->assertCount(2, $orders);
        $this->assertSame(['zahlung_offen'], $orders->pluck('status')->unique()->values()->all());
        $this->assertCount($before, Mail::sent(CustomerUpdateMail::class), 'keine Zahlungsaufforderung per Mail bei Online-Zahlung');
        \Illuminate\Support\Facades\Http::assertSent(fn ($r) => (int) $r['line_items[0][price_data][unit_amount]'] + (int) $r['line_items[1][price_data][unit_amount]'] > 50000);
        $this->assertNotEmpty(session('cart'), 'Warenkorb bleibt bis zur Zahlung');

        // Webhook: eine Zahlung → beide Vorgänge bezahlt, Zahlungsbestätigung mit Rechnung
        $payload = json_encode(['type' => 'checkout.session.completed', 'data' => ['object' => ['id' => 'cs_cart_1', 'payment_status' => 'paid']]]);
        $t = time();
        $this->call('POST', '/stripe/webhook/', [], [], [], ['HTTP_STRIPE_SIGNATURE' => "t={$t},v1=".hash_hmac('sha256', $t.'.'.$payload, 'whsec_test'), 'CONTENT_TYPE' => 'application/json'], $payload)->assertOk();
        $this->assertSame(['bezahlt'], Order::query()->where('stripe_session_id', 'cs_cart_1')->pluck('status')->unique()->values()->all());
        $this->assertSame(2, Order::query()->where('stripe_session_id', 'cs_cart_1')->whereNotNull('invoice_number')->count());
        Mail::assertSent(CustomerUpdateMail::class, fn ($m) => $m->kind === 'bezahlt' && $m->order->type === 'kurs');
        $this->get('/zahlung/danke/?o='.$orders->first()->number)->assertOk();
        $this->assertEmpty(session('cart', []));
    }
}
