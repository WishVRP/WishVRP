<?php

namespace App\Http\Controllers;

use App\Mail\NoticeMail;
use App\Models\Course;
use App\Models\Order;
use App\Models\SiteEvent;
use App\Support\CourseCalendar;
use App\Support\OrderStatusFlow;
use App\Support\Pdf;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

/** Firmen- und Gruppenanfrage (Teamevent): Vorgang „Anfrage“ + unverbindliche Kostenschätzung als PDF an Firma und Manufaktur. */
class CompanyInquiryController extends Controller
{
    public const MAX_PERSONS = 60;

    /** Kurse, die für Gruppen angefragt werden können (online buchbare + Gruppenformat ohne festen Preis). */
    public static function courses()
    {
        return Course::query()->published()->orderBy('sort')->get()
            ->filter(fn (Course $c) => CourseCalendar::bookable($c) || $c->category === 'gruppe')->values();
    }

    public function store(Request $request): RedirectResponse
    {
        if (filled($request->input('website'))) {
            return back()->with('company_ok', 'U0000-0000');   // Honeypot
        }
        $data = $request->validate([
            'firma' => ['required', 'string', 'max:160'],
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:190'],
            'phone' => ['nullable', 'string', 'max:40'],
            'kurs' => ['required', 'string', 'max:80'],
            'personen' => ['required', 'integer', 'min:1', 'max:'.self::MAX_PERSONS],
            'zeitraum' => ['nullable', 'string', 'max:160'],
            'message' => ['nullable', 'string', 'max:3000'],
            'consent' => ['accepted'],
        ], [
            'firma.required' => 'Bitte gib den Namen der Firma bzw. Gruppe an.', 'name.required' => 'Bitte gib eine Ansprechperson an.',
            'email.required' => 'Bitte gib deine E-Mail-Adresse an.', 'personen.max' => 'Für mehr als '.self::MAX_PERSONS.' Personen ruf uns bitte an.',
            'consent.accepted' => 'Bitte stimme der Verarbeitung deiner Angaben zu.',
        ]);
        $course = self::courses()->firstWhere('slug', $data['kurs']);
        if (! $course) {
            return back()->withErrors(['kurs' => 'Bitte wähle ein Kursformat.'])->withInput();
        }
        $n = (int) $data['personen'];
        $estimate = $course->price_from ? round((float) $course->price_from * $n, 2) : null;

        $order = OrderStatusFlow::quietly(fn () => Order::create([
            'type' => 'anfrage', 'status' => 'neu',
            'name' => $data['name'], 'email' => $data['email'], 'phone' => $data['phone'] ?? null,
            'item' => mb_substr('Teamevent: '.$course->name.' · '.$n.' '.($n === 1 ? 'Person' : 'Personen').' · '.$data['firma'], 0, 190),
            'course_id' => $course->id, 'participants' => $n,
            'message' => trim('Firma/Gruppe: '.$data['firma']."\nWunschzeitraum: ".(($data['zeitraum'] ?? null) ?: 'offen')
                .($estimate ? "\nRichtwert laut Website: ".number_format($estimate, 2, ',', '.').' €' : "\nPreis: nach Absprache")
                .(filled($data['message'] ?? null) ? "\n\n".$data['message'] : '')),
            'source_path' => '/erlebnisse/teamevent/',
        ]));
        $pdf = Pdf::render('pdf.company-estimate', ['o' => $order, 'course' => $course, 'n' => $n, 'firma' => $data['firma'],
            'zeitraum' => $data['zeitraum'] ?? null, 'estimate' => $estimate, 'pdfTitle' => 'Kostenschätzung '.$order->number]);
        $file = ['data' => $pdf, 'name' => 'Kostenschaetzung-'.$order->number.'.pdf', 'mime' => 'application/pdf'];
        $c = config('ulbrich');
        try {
            Mail::raw("Neue Firmenanfrage {$order->number}\n\n{$order->item}\n{$order->message}\n\nAnsprechperson: {$order->name} · {$order->email}".($order->phone ? " · {$order->phone}" : '')
                ."\n\nBearbeiten in der Verwaltung → Bestellungen & Buchungen.", function ($m) use ($c, $order, $file) {
                    $m->to($c['email'])->replyTo($order->email, $order->name)->subject("Neu: Firmenanfrage {$order->number}")->attachData($file['data'], $file['name'], ['mime' => $file['mime']]);
                });
            Mail::to($order->email, $order->name)->send(new NoticeMail(
                subjectLine: 'Deine Anfrage für ein Teamevent ('.$order->number.')',
                kicker: 'Firmenanfrage · '.$order->number,
                title: 'Danke für eure Anfrage',
                greeting: 'Hallo '.(trim((string) strtok($order->name, ' ')) ?: '').',',
                paragraphs: [
                    "vielen Dank für eure Anfrage für {$n} ".($n === 1 ? 'Person' : 'Personen')." ({$course->name}).",
                    $estimate ? 'Im Anhang findet ihr eine unverbindliche Kostenschätzung auf Basis der Preise auf unserer Website. Termin, Ablauf und den endgültigen Preis stimmen wir persönlich mit euch ab.'
                        : 'Für dieses Format stimmen wir Termin, Ablauf und Preis persönlich mit euch ab. Im Anhang findet ihr eure Angaben als Übersicht.',
                    $c['owner'].' meldet sich in Kürze bei euch.',
                ],
                footnote: 'Diese E-Mail gehört zu eurer Anfrage '.$order->number.'.',
                kind: 'firmenanfrage',
                files: [$file],
            ));
        } catch (\Throwable $e) {
            report($e);
        }
        SiteEvent::create(['name' => 'anfrage', 'path' => '/erlebnisse/teamevent/', 'occurred_on' => now()->toDateString()]);

        return redirect('/erlebnisse/teamevent/#firmenanfrage')->with('company_ok', $order->number);
    }
}
