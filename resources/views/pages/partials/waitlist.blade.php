{{-- Warteliste: Wunschtag belegt → Mail, sobald er wieder frei wird (z. B. nach Storno oder Umbuchung). --}}
<section class="block block--sunken" id="warteliste" aria-labelledby="wl-h">
    <div class="container inquiry">
        <div class="inquiry__intro">
            <h2 id="wl-h" class="h-section">Wunschtag schon belegt?</h2>
            <p class="lead mt-4">Trag dich auf die Warteliste ein. Wird der Tag wieder frei – etwa durch eine Umbuchung –, schicken wir dir sofort eine E-Mail. Wer dann zuerst bucht, bekommt den Tag.</p>
        </div>
        <div>
            @if (session('waitlist_ok'))
                <p class="form-success" role="status">Du stehst auf der Warteliste für den <b>{{ session('waitlist_ok') }}</b>. Wir melden uns, sobald der Tag frei wird.</p>
            @endif
            @error('waitlist')<p class="field__error" role="alert">{{ $message }}</p>@enderror
            <form class="inquiry__form" method="post" action="{{ route('waitlist') }}">
                @csrf
                <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
                <div class="fields">
                    <label class="field">
                        <span class="field__label">Kurs</span>
                        <select name="kurs">
                            @foreach ($bookable as $co)
                                <option value="{{ $co->slug }}" @selected(old('kurs', $selected?->slug) === $co->slug)>{{ $co->name }}</option>
                            @endforeach
                        </select>
                    </label>
                    <label class="field">
                        <span class="field__label">Wunschtag</span>
                        <input type="date" name="datum" required min="{{ \App\Support\CourseCalendar::first()->toDateString() }}" value="{{ old('datum') }}">
                        @error('datum')<span class="field__error">{{ $message }}</span>@enderror
                    </label>
                    <label class="field">
                        <span class="field__label">Name (optional)</span>
                        <input type="text" name="name" maxlength="120" autocomplete="name" value="{{ old('name') }}">
                    </label>
                    <label class="field">
                        <span class="field__label">E-Mail *</span>
                        <input type="email" name="email" required maxlength="190" autocomplete="email" value="{{ old('email') }}">
                        @error('email')<span class="field__error">{{ $message }}</span>@enderror
                    </label>
                </div>
                <label class="check">
                    <input type="checkbox" name="consent" value="1" required @checked(old('consent'))>
                    <span>Ihr dürft mir einmal eine E-Mail schicken, wenn dieser Tag frei wird. Meine Angaben werden danach nicht weiter genutzt (<a href="/datenschutz/">Datenschutz</a>).</span>
                </label>
                @error('consent')<p class="field__error" role="alert">{{ $message }}</p>@enderror
                <button type="submit" class="btn btn--secondary btn--lg mt-5">Auf die Warteliste</button>
            </form>
        </div>
    </div>
</section>
