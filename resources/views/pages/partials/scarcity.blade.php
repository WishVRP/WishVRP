{{-- Ehrliche Knappheit aus dem Kalender: nur wenn im nächsten Monat höchstens 3 Samstage frei sind. --}}
@php $scarce = $course ? \App\Support\CourseCalendar::scarcity($course) : null; @endphp
@if ($scarce)
    <p class="scarcity" role="note">
        <span class="scarcity__dot" aria-hidden="true"></span>
        @if ($scarce['free'] === 0)
            Im {{ $scarce['month'] }} sind alle Samstage vergeben – unter der Woche gibt es noch freie Tage.
        @else
            Im {{ $scarce['month'] }} {{ $scarce['free'] === 1 ? 'ist nur noch 1 Samstag' : 'sind nur noch '.$scarce['free'].' Samstage' }} frei.
        @endif
    </p>
@endif
