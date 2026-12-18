<?php

namespace Tests\Feature;

use App\Mail\NoticeMail;
use App\Models\Course;
use App\Models\DiscountCode;
use App\Models\MailOptOut;
use App\Models\Order;
use App\Models\Voucher;
use App\Models\WaitlistEntry;
use App\Support\CourseCalendar;
use App\Support\Marketing;
use App\Support\OrderPaid;
use App\Support\OrderStatusFlow;
use Database\Seeders\CourseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

/** Gutschein-Erinnerungen, Folgeangebot + Freunde-werben, Warteliste, Knappheit, Abbestellen. */
class MarketingTest extends TestCase
{
    use RefreshDatabase;

    private array $contact = ['name' => 'Erika Muster', 'email' => 'erika@example.org', 'consent' => '1', 'agb' => '1'];

    protected function setUp(): void
    {
        parent::setUp();
        Mail::fake();
        $this->seed(CourseSeeder::class);
    }

    private function paidVoucher(float $value = 300, array $x = []): Voucher
    {
        $order = OrderStatusFlow::quietly(fn () => Order::create(['type' => 'gutschein', 'status' => 'bezahlt', 'name' => 'Dani Käufer', 'email' => 'dani@example.org', 'amount' => $value]));
        $order->forceFill(['paid_at' => now()])->saveQuietly();

        return Voucher::create($x + ['code' => Voucher::newCode(), 'value' => $value, 'persons' => 1, 'status' => 'bezahlt', 'order_id' => $order->id, 'valid_until' => now()->addYears(3)->endOfYear()]);
    }

    public function test_voucher_reminder_after_90_days_and_before_expiry_once_each(): void
    {
        $v = $this->paidVoucher(300, ['recipient' => 'Jeremy', 'recipient_email' => 'jeremy@example.org', 'sent_to_recipient_at' => now()]);
        $this->assertSame(0, Marketing::voucherReminders());

        $this->travel(91)->days();
        $this->assertSame(1, Marketing::voucherReminders());
        $this->assertSame(0, Marketing::voucherReminders(), 'nur einmal');
        Mail::assertSent(NoticeMail::class, fn (NoticeMail $m) => $m->hasTo('jeremy@example.org') && $m->kind === 'gutschein-erinnerung'
            && $m->codeBox['code'] === $v->code && $m->unsubscribeUrl !== null);

        // kurz vor Ablauf: zweite Erinnerung (Restguthaben vorhanden)
        $this->travelTo($v->valid_until->copy()->subDays(30));
        $this->assertSame(1, Marketing::voucherReminders());
        Mail::assertSent(NoticeMail::class, fn (NoticeMail $m) => $m->kind === 'gutschein-ablauf');
    }

    public function test_voucher_reminder_goes_to_buyer_and_respects_opt_out(): void
    {
        $this->paidVoucher();
        MailOptOut::create(['email_key' => \App\Models\XmasEntry::emailKey('dani@example.org')]);
        $this->travel(91)->days();
        $this->assertSame(0, Marketing::voucherReminders());
        Mail::assertNothingSent();
    }

    public function test_followup_after_course_with_personal_and_friend_code_then_reward(): void
    {
        $course = Course::query()->where('slug', 'klingenkurs')->first();
        $day = now()->addDays(5)->startOfDay();
        $order = OrderStatusFlow::quietly(fn () => Order::create(['type' => 'kurs', 'status' => 'bestaetigt', 'name' => 'Lea Schmied', 'email' => 'lea@example.org',
            'course_id' => $course->id, 'course_start' => $day, 'course_end' => $day, 'participants' => 1, 'amount' => 440]));

        $this->travelTo($day->copy()->addDays(10));
        $this->assertSame(0, Marketing::courseFollowups());
        $this->travelTo($day->copy()->addDays(21)->setTime(10, 15));
        $this->assertSame(1, Marketing::courseFollowups());
        $this->assertSame(0, Marketing::courseFollowups());

        $own = DiscountCode::query()->where('code', 'like', 'WEITER-%')->sole();
        $friend = DiscountCode::query()->where('code', 'like', 'FREUND-%')->sole();
        $this->assertSame(['lea@example.org', 5, 'kurse', 1], [$own->email, $own->percent, $own->scope, $own->max_uses]);
        $this->assertSame([$order->id, null, 5], [$friend->referrer_order_id, $friend->email, $friend->percent]);
        Mail::assertSent(NoticeMail::class, fn (NoticeMail $m) => $m->hasTo('lea@example.org') && $m->kind === 'folgeangebot'
            && str_contains($m->subjectLine, 'Klingenkurs „Alternativ“') && str_contains(implode(' ', $m->paragraphs), $friend->code));

        // Freundin bucht mit dem Freunde-Code und zahlt → Dankeschön an Lea
        $this->post('/warenkorb/hinzufuegen/', ['type' => 'kurs', 'kurs' => 'grundlagenkurs', 'datum' => now()->addDays(20)->toDateString(), 'teilnehmer' => 1]);
        $this->post('/kasse/', $this->contact + ['discount_code' => $friend->code])->assertSessionHasNoErrors();
        $friendOrder = Order::query()->where('email', 'erika@example.org')->sole();
        $this->assertSame($friend->code, $friendOrder->discount_code);
        OrderPaid::paid($friendOrder, 'ueberweisung');
        $reward = DiscountCode::query()->where('code', 'like', 'DANKE-%')->sole();
        $this->assertSame('lea@example.org', $reward->email);
        Mail::assertSent(NoticeMail::class, fn (NoticeMail $m) => $m->hasTo('lea@example.org') && $m->kind === 'empfehlung' && $m->codeBox['code'] === $reward->code);
    }

    public function test_waitlist_notifies_once_when_day_becomes_free(): void
    {
        $day = now()->addDays(30)->toDateString();
        $this->post('/warenkorb/hinzufuegen/', ['type' => 'kurs', 'kurs' => 'grundlagenkurs', 'datum' => $day, 'teilnehmer' => 1]);
        $this->post('/kasse/', $this->contact)->assertSessionHasNoErrors();
        $booked = Order::sole();

        $base = ['kurs' => 'grundlagenkurs', 'datum' => $day, 'email' => 'warte@example.org', 'consent' => '1'];
        $this->post('/schmiedekurse/warteliste/', array_merge($base, ['datum' => now()->addDays(40)->toDateString()]))->assertSessionHasErrors('waitlist');   // freier Tag
        $this->post('/schmiedekurse/warteliste/', $base)->assertSessionHasNoErrors()->assertSessionHas('waitlist_ok');
        $this->assertSame(1, WaitlistEntry::count());

        $this->assertSame(0, Marketing::waitlist());
        $booked->update(['status' => 'storniert']);
        $this->assertSame(1, Marketing::waitlist());
        $this->assertSame(0, Marketing::waitlist());
        Mail::assertSent(NoticeMail::class, fn (NoticeMail $m) => $m->hasTo('warte@example.org') && $m->kind === 'warteliste');
        $this->get('/schmiedekurse/buchen/')->assertSee('Wunschtag schon belegt?');
    }

    public function test_scarcity_shows_only_when_few_saturdays_left(): void
    {
        config(['ulbrich.booking.opens_on' => now()->addMonthNoOverflow()->startOfMonth()->toDateString()]);
        $course = Course::query()->where('slug', 'grundlagenkurs')->first();
        $this->assertNull(CourseCalendar::scarcity($course));
        $month = Carbon::parse(config('ulbrich.booking.opens_on'));
        $sats = [];
        for ($d = $month->copy(); $d->month === $month->month; $d->addDay()) {
            if ($d->isSaturday()) {
                $sats[] = $d->toDateString();
            }
        }
        foreach (array_slice($sats, 0, count($sats) - 2) as $s) {
            \App\Models\CalendarBlock::create(['date' => $s]);
        }
        $this->assertSame(2, CourseCalendar::scarcity($course)['free']);
        $this->get('/schmiedekurse/buchen/?kurs=grundlagenkurs')->assertSee('nur noch 2 Samstage');
        $this->get('/schmiedekurse/grundlagenkurs/')->assertSee('nur noch 2 Samstage');
    }

    public function test_one_click_opt_out_link(): void
    {
        $url = MailOptOut::url('Lea@Example.org');
        $this->get('/mails/abbestellen/?e=x')->assertForbidden();
        $this->followingRedirects()->get($url)->assertOk()->assertSee('keine Erinnerungen und Angebote mehr');
        $this->assertTrue(MailOptOut::blocked('lea@example.org'));
        $this->get('/newsletter/abmelden/')->assertOk();
    }
}
