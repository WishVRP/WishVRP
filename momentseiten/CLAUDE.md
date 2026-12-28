# Projektregeln Momentseiten

Diese Regeln gelten in `momentseiten/` und ersetzen dort die Regeln des Ulbrich-Projekts im Hauptordner.

- Nichts veröffentlichen, buchen, registrieren oder versenden ohne ausdrückliche Freigabe im aktuellen Chat.
- Nichts erfinden: keine Bewertungen, Kundenzahlen, Suchvolumina, Betreiberangaben. Fehlendes mit `<x-fehlt>` zeigen. `LaunchGate` nie umgehen.
- Preise und Grenzen nur in `config/preise.php` oder als neue Preisversion. In Texten Platzhalter wie `{preis:ev-basic}` verwenden.
- EventVault spricht mit „ihr“, EverMemory mit „Sie“, ruhig und ohne Verkaufsdruck.
- Öffentliche Seiten brauchen `App\Support\Seo`, einen Pfad mit `/` am Ende und einen Eintrag in der Sitemap. Gastseiten nie indexieren.
- Keine `style`-Attribute, keine fremden Skripte oder Schriften. Keine Messung auf Gast- und Gedenkseiten.
- `/q/`-Adressen sind gedruckt und graviert. Nie ändern, nie neu vergeben.
- Jeder Zugriff wird serverseitig über `App\Services\Access` geprüft. Keine Inhalte oder Kennungen in Logs.
- Löschende Vorgänge schreiben in `Loeschjournal`.
- Migrationen nur ergänzend, damit ein Rollback des Codes möglich bleibt. Danach `php werkzeug/modelle.php` und Pint.
- Vor dem Abschluss: `php artisan test`, `vendor/bin/phpstan analyse`, `vendor/bin/pint --test`, `npm run build`, beide Browserläufe. Neue Jobs brauchen einen Neustart des Workers.
- Stand und nächster Einstieg stehen in `docs/STATUS.md`. Nach jeder Etappe aktualisieren.

## Planer und Anfragen
- Texte der Bereichsseiten in `resources/texte/<bereich>.php`, Funktionen, Anlässe und Farben in `config/planer.php`. Neuer Anlass: dort, in `vorschlag` und in `config/vorlagen.php` eintragen (PlanerTest prüft das).
- Anfragen laufen über `App\Models\Inquiry`. Benachrichtigungen enthalten nie Namen oder Kontaktdaten.
