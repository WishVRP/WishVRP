{{-- Firmen-/Gruppenanfrage mit unverbindlicher Kostenschätzung (PDF per E-Mail). --}}
@php $groupCourses = \App\Http\Controllers\CompanyInquiryController::courses(); @endphp
<section class="block block--sunken" id="firmenanfrage" aria-labelledby="fa-h">
    <div class="container inquiry">
        <div class="inquiry__intro">
            <h2 id="fa-h" class="h-section">Teamevent anfragen</h2>
            <p class="lead mt-4">Nennt uns Kursformat, Gruppengröße und Wunschzeitraum. Ihr bekommt sofort eine unverbindliche Kostenschätzung als PDF per E-Mail – {{ config('ulbrich.owner') }} meldet sich anschließend persönlich.</p>
            <p class="muted mt-4">Es wird nichts gebucht und nichts abgebucht. Pro Tag findet nur ein Kurs statt – der Tag gehört eurer Gruppe.</p>
        </div>
        <div>
            @if (session('company_ok'))
                <div class="form-success" role="status">
                    <h3>Danke – eure Anfrage ist angekommen.</h3>
                    <p>Vorgangsnummer <strong>{{ session('company_ok') }}</strong>. Die Kostenschätzung ist unterwegs in euer Postfach.</p>
                </div>
            @endif
            <form class="inquiry__form" method="post" action="{{ route('company.inquiry') }}">
                @csrf
                <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
                <div class="fields">
                    <label class="field field--wide">
                        <span class="field__label">Firma bzw. Gruppe *</span>
                        <input type="text" name="firma" required maxlength="160" autocomplete="organization" value="{{ old('firma') }}">
                        @error('firma')<span class="field__error">{{ $message }}</span>@enderror
                    </label>
                    <label class="field">
                        <span class="field__label">Kursformat</span>
                        <select name="kurs">
                            @foreach ($groupCourses as $co)
                                <option value="{{ $co->slug }}" @selected(old('kurs') === $co->slug)>{{ $co->name }} – {{ $co->duration_label }}{{ $co->price_from ? ', '.number_format($co->price_from, 0, ',', '.').' € p. P.' : ', Preis nach Absprache' }}</option>
                            @endforeach
                        </select>
                        @error('kurs')<span class="field__error">{{ $message }}</span>@enderror
                    </label>
                    <label class="field">
                        <span class="field__label">Personen *</span>
                        <input type="number" name="personen" required min="1" max="{{ \App\Http\Controllers\CompanyInquiryController::MAX_PERSONS }}" value="{{ old('personen', 6) }}" inputmode="numeric">
                        @error('personen')<span class="field__error">{{ $message }}</span>@enderror
                    </label>
                    <label class="field field--wide">
                        <span class="field__label">Wunschzeitraum (optional)</span>
                        <input type="text" name="zeitraum" maxlength="160" placeholder="z. B. Mai 2027, ein Freitag" value="{{ old('zeitraum') }}">
                    </label>
                    <label class="field">
                        <span class="field__label">Ansprechperson *</span>
                        <input type="text" name="name" required maxlength="120" autocomplete="name" value="{{ old('name') }}">
                        @error('name')<span class="field__error">{{ $message }}</span>@enderror
                    </label>
                    <label class="field">
                        <span class="field__label">E-Mail *</span>
                        <input type="email" name="email" required maxlength="190" autocomplete="email" value="{{ old('email') }}">
                        @error('email')<span class="field__error">{{ $message }}</span>@enderror
                    </label>
                    <label class="field">
                        <span class="field__label">Telefon (optional)</span>
                        <input type="tel" name="phone" maxlength="40" autocomplete="tel" value="{{ old('phone') }}">
                    </label>
                    <label class="field field--wide">
                        <span class="field__label">Nachricht (optional)</span>
                        <textarea name="message" rows="3" maxlength="3000" placeholder="Anlass, Wünsche, Fragen">{{ old('message') }}</textarea>
                    </label>
                </div>
                <label class="check">
                    <input type="checkbox" name="consent" value="1" required @checked(old('consent'))>
                    <span>Ich bin einverstanden, dass meine Angaben zur Bearbeitung der Anfrage gespeichert werden (<a href="/datenschutz/">Datenschutz</a>).</span>
                </label>
                @error('consent')<p class="field__error" role="alert">{{ $message }}</p>@enderror
                <button type="submit" class="btn btn--primary btn--lg mt-5">Kostenschätzung anfordern</button>
            </form>
        </div>
    </div>
</section>
