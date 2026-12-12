{{-- Gutschein kaufen: Kurs + Personen oder Wunschbetrag → Zahlung → Gutschein (PDF) per E-Mail, einlösbar im Buchungskalender. --}}
@php
    $calendar = \App\Support\CourseCalendar::class;
    $buyable = $courses->filter(fn ($co) => $calendar::bookable($co))->values();
    $online = \App\Support\Stripe::enabled();
    $max = (int) config('ulbrich.booking.max_persons');
    $msgMax = \App\Models\Voucher::MESSAGE_MAX;
    $free = old('kurs') === \App\Models\Voucher::FREE;
    $first = $free ? null : ($buyable->firstWhere('slug', old('kurs')) ?? $buyable->first());
@endphp
<section class="block block--sunken" id="anfrage" aria-labelledby="gs-h">
    <div class="container inquiry">
        <div class="inquiry__intro">
            <h2 id="gs-h" class="h-section">Gutschein {{ $online ? 'kaufen' : 'bestellen' }}</h2>
            <p class="lead mt-4">Wähle einen Kurs mit Personenzahl – oder einen frei wählbaren Betrag. Eingelöst wird der Gutschein bei der Kursbuchung oder im Shop; ein Restguthaben bleibt auf dem Code. {{ $online ? 'Nach der Zahlung bekommst du den Gutschein sofort als PDF zum Ausdrucken per E-Mail.' : 'Du bekommst die Zahlungsdaten per E-Mail; nach Zahlungseingang schicken wir dir den Gutschein als PDF zum Ausdrucken.' }}</p>
            <p class="muted mt-4">Gültig bis Ende {{ \App\Models\Voucher::defaultValidUntil()->year }}.</p>

            <div class="voucher-buy__preview mt-6" data-voucher aria-live="polite">
                <div class="voucher voucher--big">
                    <p class="voucher__kind">GUTSCHEIN</p>
                    <p class="voucher__title" data-vp-course>{{ $first?->name ?? 'Schmiedekurs nach Wahl' }}</p>
                    <p class="voucher__meta" data-vp-meta>{{ $first?->duration_label }}</p>
                    <p class="voucher__for" data-vp-for hidden>für <span data-vp-name></span></p>
                    <p class="voucher__msg" data-vp-msg hidden></p>
                    <p class="voucher__brand">{{ config('ulbrich.name') }} · {{ config('ulbrich.place_label') }}</p>
                    <span class="voucher__stamp">Nº<br>___</span>
                </div>
                <p class="voucher-builder__price">Wert <strong data-vp-price>{{ $first ? number_format($first->price_from, 0, ',', '.').' €' : '–' }}</strong></p>
            </div>
        </div>
        <div>
            @if (session('order_ok'))
                <div class="form-success" id="anfrage-gesendet" role="status">
                    <h3>Danke – deine Bestellung ist angekommen.</h3>
                    <p>Vorgangsnummer <strong>{{ session('order_ok') }}</strong>. Nach Zahlungseingang schicken wir dir den Gutschein per E-Mail.</p>
                </div>
            @endif
            <form class="inquiry__form" method="post" action="/gutschein/kaufen/" data-voucher-form>
                @csrf
                <input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
                <div class="fields">
                    <label class="field">
                        <span class="field__label">Gutschein für</span>
                        <select name="kurs">
                            @foreach ($buyable as $co)
                                <option value="{{ $co->slug }}" data-name="{{ $co->name }}" data-price="{{ $co->price_from }}" data-duration="{{ $co->duration_label }}" @selected($first?->is($co))>{{ $co->name }} – {{ number_format($co->price_from, 0, ',', '.') }} € p. P.</option>
                            @endforeach
                            <option value="{{ \App\Models\Voucher::FREE }}" data-name="Schmiedekurs nach Wahl" @selected($free)>Kurs nach Wahl – Wunschbetrag</option>
                        </select>
                        @error('kurs')<span class="field__error">{{ $message }}</span>@enderror
                    </label>
                    <label class="field" data-voucher-persons @if ($free) hidden @endif>
                        <span class="field__label">Personen</span>
                        <input type="number" name="personen" min="1" max="{{ $max }}" value="{{ old('personen', 1) }}">
                        @error('personen')<span class="field__error">{{ $message }}</span>@enderror
                    </label>
                    <label class="field" data-voucher-amount @unless ($free) hidden @endunless>
                        <span class="field__label">Wunschbetrag in €</span>
                        <input type="text" name="betrag" inputmode="decimal" pattern="[0-9]{1,5}([,.][0-9]{1,2})?" title="Betrag in Euro, z. B. 150 oder 55,50" placeholder="z. B. 150" value="{{ old('betrag') }}">
                        @error('betrag')<span class="field__error">{{ $message }}</span>@enderror
                    </label>
                    <label class="field field--wide">
                        <span class="field__label">Für (Name auf dem Gutschein, optional)</span>
                        <input type="text" name="empfaenger" maxlength="{{ \App\Models\Voucher::NAME_MAX }}" placeholder="z. B. Jeremy" value="{{ old('empfaenger') }}" data-voucher-name>
                        @error('empfaenger')<span class="field__error">{{ $message }}</span>@enderror
                    </label>
                    <label class="field field--wide">
                        <span class="field__label">Text auf dem Gutschein (optional, max. {{ $msgMax }} Zeichen)</span>
                        <textarea name="geschenk_nachricht" rows="2" maxlength="{{ $msgMax }}" placeholder="z. B. Alles Gute zum Geburtstag wünschen dir Dani und Mike" data-voucher-msg>{{ old('geschenk_nachricht') }}</textarea>
                        @error('geschenk_nachricht')<span class="field__error">{{ $message }}</span>@enderror
                    </label>
                </div>
                <fieldset class="fields">
                    <legend class="field__label">Direkt an die beschenkte Person schicken (optional)</legend>
                    <p class="tech muted field--wide">Du bekommst den Gutschein immer selbst als PDF zum Ausdrucken. Wenn du willst, schicken wir ihn zusätzlich an die beschenkte Person – auf Wunsch genau an einem bestimmten Tag, z. B. am 24.12. morgens.</p>
                    <label class="field">
                        <span class="field__label">E-Mail der beschenkten Person</span>
                        <input type="email" name="geschenk_email" maxlength="190" autocomplete="off" value="{{ old('geschenk_email') }}">
                        @error('geschenk_email')<span class="field__error">{{ $message }}</span>@enderror
                    </label>
                    <label class="field">
                        <span class="field__label">Verschicken am (leer = sofort nach Zahlung)</span>
                        <input type="date" name="geschenk_datum" min="{{ now()->toDateString() }}" value="{{ old('geschenk_datum') }}">
                        @error('geschenk_datum')<span class="field__error">{{ $message }}</span>@enderror
                    </label>
                </fieldset>
                @include('pages.partials.contact-fields')
                <label class="check">
                    <input type="checkbox" name="agb" value="1" required @checked(old('agb'))>
                    <span>Ich habe die <a href="/agb/">AGB</a>, die <a href="/gutscheinbedingungen/">Gutscheinbedingungen</a> und die <a href="/widerruf/">Widerrufsbelehrung</a> gelesen.</span>
                </label>
                @error('agb')<p class="field__error" role="alert">{{ $message }}</p>@enderror
                <button type="submit" class="btn btn--primary btn--lg mt-5">{{ $online ? 'Zahlungspflichtig bestellen' : 'Gutschein bestellen' }}</button>
            </form>
        </div>
    </div>
</section>
