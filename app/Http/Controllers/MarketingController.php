<?php

namespace App\Http\Controllers;

use App\Models\Course;
use App\Models\MailOptOut;
use App\Models\WaitlistEntry;
use App\Support\CourseCalendar;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

/** Abbestellen von Erinnerungen/Angeboten und Warteliste für belegte Kurstage. */
class MarketingController extends Controller
{
    /** Ein Klick aus der Mail (signierter Link). */
    public function optOut(Request $request): RedirectResponse
    {
        $key = (string) $request->query('e');
        if ($key !== '') {
            MailOptOut::query()->firstOrCreate(['email_key' => $key]);
        }

        return redirect('/newsletter/abmelden/')->with('newsletter', 'mails_off');
    }

    public function waitlist(Request $request): RedirectResponse
    {
        if (filled($request->input('website'))) {
            return back()->with('waitlist_ok', true);   // Honeypot
        }
        $data = $request->validate([
            'kurs' => ['required', 'string', 'max:80'],
            'datum' => ['required', 'date_format:Y-m-d'],
            'teilnehmer' => ['nullable', 'integer', 'min:1', 'max:'.config('ulbrich.booking.max_persons')],
            'name' => ['nullable', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:190'],
            'consent' => ['accepted'],
        ], ['email.required' => 'Bitte gib deine E-Mail-Adresse an.', 'consent.accepted' => 'Bitte bestätige, dass wir dir dazu eine E-Mail schicken dürfen.']);
        $course = Course::query()->published()->where('slug', $data['kurs'])->first();
        $day = Carbon::parse($data['datum'])->startOfDay();
        if (! $course || ! CourseCalendar::bookable($course) || $day->lt(CourseCalendar::first()) || $day->gt(CourseCalendar::last())) {
            return back()->withErrors(['waitlist' => 'Für diesen Tag ist keine Warteliste möglich.'])->withInput();
        }
        if (CourseCalendar::available($course, $day)) {
            return back()->withErrors(['waitlist' => 'Dieser Tag ist gerade frei – du kannst ihn direkt buchen.'])->withInput();
        }
        WaitlistEntry::query()->updateOrCreate(
            ['course_id' => $course->id, 'date' => $day->toDateString(), 'email_key' => \App\Models\XmasEntry::emailKey($data['email'])],
            ['email' => $data['email'], 'name' => $data['name'] ?? null, 'persons' => $data['teilnehmer'] ?? 1, 'notified_at' => null],
        );

        return redirect('/schmiedekurse/buchen/?kurs='.$course->slug.'#warteliste')->with('waitlist_ok', $day->locale('de')->isoFormat('D. MMMM YYYY'));
    }
}
