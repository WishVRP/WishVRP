<?php

namespace Tests\Feature;

use App\Mail\NoticeMail;
use App\Models\Order;
use Database\Seeders\CourseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class CompanyInquiryTest extends TestCase
{
    use RefreshDatabase;

    public function test_company_inquiry_creates_request_and_sends_estimate_pdf(): void
    {
        Mail::fake();
        $this->seed(CourseSeeder::class);
        $this->get('/erlebnisse/teamevent/')->assertOk()->assertSee('Kostenschätzung anfordern')->assertSee('name="firma"', false);

        $base = ['firma' => 'Muster GmbH', 'name' => 'Petra Plan', 'email' => 'petra@muster.example', 'kurs' => 'grundlagenkurs', 'personen' => 8, 'consent' => '1'];
        $this->post('/firmenanfrage/', array_merge($base, ['firma' => '']))->assertSessionHasErrors('firma');
        $this->post('/firmenanfrage/', $base + ['zeitraum' => 'Mai 2027'])->assertRedirect('/erlebnisse/teamevent/#firmenanfrage')->assertSessionHas('company_ok');

        $o = Order::sole();
        $this->assertSame(['anfrage', 'neu', 8], [$o->type, $o->status, (int) $o->participants]);
        $this->assertStringContainsString('Muster GmbH', $o->item);
        $this->assertStringContainsString('2.400,00 €', $o->message);   // 8 × 300 € laut Website
        Mail::assertSent(NoticeMail::class, fn (NoticeMail $m) => $m->hasTo('petra@muster.example') && $m->kind === 'firmenanfrage'
            && count($m->attachments()) === 1 && str_starts_with($m->files[0]['data'], '%PDF'));

        $html = view('pdf.company-estimate', ['o' => $o, 'course' => $o->course, 'n' => 8, 'firma' => 'Muster GmbH', 'zeitraum' => 'Mai 2027',
            'estimate' => 2400.0, 'c' => config('ulbrich'), 'logo' => null])->render();
        $this->assertStringContainsString('Unverbindliche Kostenschätzung', $html);
        $this->assertStringContainsString('2.400,00 €', $html);
        $this->assertStringContainsString('größere Gruppen planen wir individuell', $html);

        // Gruppenformat ohne Preis → „nach Absprache“
        $this->post('/firmenanfrage/', array_merge($base, ['kurs' => 'manager-schmiedekurs']))->assertSessionHasNoErrors()->assertSessionHas('company_ok');
        $this->assertSame(2, Order::count());
        $this->assertStringContainsString('nach Absprache', Order::query()->orderByDesc('id')->first()->message);
    }
}
