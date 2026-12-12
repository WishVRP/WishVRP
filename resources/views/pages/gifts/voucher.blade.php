<x-layouts.site :meta="$meta" :schema="$schema" :current="$path">
    <x-page.hero :meta="$meta" title="Schmiedekurs-Gutschein" kicker="Gutschein verschenken" tone="violet"
        lead="Einen Schmiedekurs verschenken: Die beschenkte Person sucht sich Kurs und Termin später selbst aus und bucht online.">
        <x-slot:actions>
            <x-ui.button href="#anfrage" variant="violet" size="lg">Gutschein gestalten</x-ui.button>
        </x-slot:actions>
    </x-page.hero>

    @include('pages.partials.voucher-buy')

    <x-page.section title="So funktioniert der Gutschein" kicker="Ablauf" kicker-color="violet">
        <ol class="big-steps" role="list">
            <li class="reveal"><span class="big-steps__num">01</span><h3>Gutschein bestellen</h3><p>Kurs oder Wunschbetrag wählen, Namen und Gruß eintragen, bestellen.</p></li>
            <li class="reveal reveal-delay-1"><span class="big-steps__num">02</span><h3>Verschenken</h3><p>Nach Zahlungseingang kommt der Gutschein als PDF per E-Mail – auf Wunsch auch direkt an die beschenkte Person.</p></li>
            <li class="reveal reveal-delay-2"><span class="big-steps__num">03</span><h3>Termin selbst wählen</h3><p>Die beschenkte Person bucht Kurs und Termin online.</p></li>
        </ol>
    </x-page.section>

    <x-page.section title="Fragen zum Gutschein" kicker="FAQ" kicker-color="violet" sunken>
        @include('pages.partials.faq', ['faqs' => \App\Support\Faqs::voucher()])
    </x-page.section>

    <x-page.cta title="Lieber telefonisch bestellen?" />
</x-layouts.site>
