# FMGR: SEO- und GEO-Vorbereitung

Stand: 30.12.2026. Geprüft am gebauten Stand mit `npm run crawl`: 115 Seiten, 106 davon in vier Sitemaps, 159 Bilder, 395 Sprungmarken, **keine Fehler**.

| Punkt | Stand | Wie geprüft |
|---|---|---|
| Seitentitel und Beschreibungen | auf jeder Seite, keine doppelten | Crawl |
| Überschriften | genau eine H1, keine Sprünge | Crawl |
| Canonicals | jede öffentliche Seite nennt sich selbst | Crawl |
| Sitemap | nur indexierbare Seiten, Impressum, Datenschutz und AGB fehlen dort bewusst | Crawl |
| robots.txt | sperrt alles, bis `SITE_MODE=live` gilt. Suchbots von KI-Diensten sind danach erlaubt, Trainingsbots gesperrt (`KI_TRAINING`) | Browsertest |
| Brotkrumen | sichtbar und als strukturierte Daten | Crawl |
| Interne Links | keine toten, keine über Weiterleitungen, keine verwaisten Seiten | Crawl |
| Bilder | Alt-Text, Größen, moderne Formate, sprechende Namen | Crawl |
| Strukturierte Daten | gültiges JSON, keine Bewertungen, kein Standort ohne bestätigte Anschrift | Crawl. Test mit dem Rich-Results-Werkzeug von Google steht aus, er braucht eine öffentliche Adresse |
| Vorschaubilder (Open Graph) | auf jeder öffentlichen Seite | Crawl |
| Fehlerseite | antwortet mit 404 und führt weiter | Crawl |
| Weiterleitungen | 308, Begründung in [docs/WEITERLEITUNGEN.md](docs/WEITERLEITUNGEN.md) | Crawl, Test |
| Dubletten | eine Seite je Suchabsicht, keine Stadtseiten | `npm run redaktion -- pruefen`, von Hand |
| Private Bereiche | Anmeldung nötig, `noindex`, nicht zwischengespeichert. Prüfberichte werden nicht gespeichert und haben keine Adresse | Browsertest |

## Bewusst noch nicht gemacht
Keine Sellbird-Anbindung, keine eigenen SEO-Skills, keine Suchvolumina ohne Quelle, keine Zusage zu Plätzen bei Google oder in KI-Antworten.

## Nach dem Start
1. Search Console und Bing Webmaster Tools, Sitemap einreichen.
2. Strukturierte Daten mit den Werkzeugen von Google und Schema.org prüfen.
3. Nach 28 Tagen Suchanfragen auswerten, siehe [docs/seo/AUSWERTUNG.md](docs/seo/AUSWERTUNG.md).

## Alle Seiten
Aktuell im internen Bereich unter `/intern/seiten/`. Diese Tabelle neu schreiben: `npm run seitenliste`

<!-- seitenliste -->
118 Adressen, davon 106 für Suchmaschinen vorgesehen.

| Adresse | Art | Thema | Suche | Stand | Bearbeitung |
|---|---|---|---|---|---|
| `/` | Kernseite | Website erstellen lassen Festpreis | ja | 2026-12-30 | fertig |
| `/seo-check/` | Kernseite | kostenloser SEO-Check | ja | 2026-12-30 | fertig |
| `/seo-check/methodik/` | Kernseite | SEO-Check Kriterien | ja | 2026-12-30 | fertig |
| `/seo-check/beispielbericht/` | Kernseite | SEO-Check Beispiel | nein | 2026-12-30 | fertig |
| `/leistungen/` | Kernseite | Website Agentur Leistungen | ja | 2026-12-30 | fertig |
| `/seo-geo-optimierung/` | Kernseite | SEO Optimierung Festpreis | ja | 2026-12-30 | fertig |
| `/webdesign/` | Kernseite | Webdesign Festpreis | ja | 2026-12-30 | fertig |
| `/preise/` | Kernseite | Website Preise | ja | 2026-12-30 | fertig |
| `/arbeitsweise/` | Kernseite | Ablauf Website erstellen | ja | 2026-12-30 | fertig |
| `/ergebnisse/` | Kernseite | SEO-Ergebnisse | ja | 2026-12-30 | fertig |
| `/ergebnisse/messermanufaktur-ulbrich/` | Kernseite | SEO Fallstudie Handwerk | ja | 2026-12-30 | fertig |
| `/branchen/` | Kernseite | Website für Branche | ja | 2026-12-30 | fertig |
| `/wissen/` | Kernseite | Website Ratgeber | ja | 2026-12-30 | fertig |
| `/tools/` | Kernseite | kostenlose SEO-Tools | ja | 2026-12-30 | fertig |
| `/kontakt/` | Kernseite | FMGR Kontakt | ja | 2026-12-30 | fertig |
| `/projektanfrage/` | Kernseite | Website Angebot anfordern | ja | 2026-12-30 | fertig |
| `/website-planen/` | Kernseite | Website Kosten berechnen | ja | 2026-12-30 | fertig |
| `/webdesign/beispiele/` | Kernseite | Webdesign Beispiele | ja | 2026-12-30 | fertig |
| `/support/` | Kernseite | Website Support | ja | 2026-12-30 | fertig |
| `/support/anfragen/` | Kernseite | Website Support buchen | nein | 2026-12-30 | fertig |
| `/support/nachbuchen/` | Kernseite | Website Support verlängern | nein | 2026-12-30 | fertig |
| `/ueber-uns/` | Kernseite | FMGR | ja | 2026-12-30 | fertig |
| `/faq/` | Kernseite | Fragen Website erstellen lassen | ja | 2026-12-30 | fertig |
| `/website-erstellen-lassen/` | Kernseite | Website erstellen lassen | ja | 2026-12-30 | fertig |
| `/onepager-erstellen-lassen/` | Kernseite | Onepager erstellen lassen | ja | 2026-12-30 | fertig |
| `/unternehmenswebsite/` | Kernseite | Unternehmenswebsite erstellen lassen | ja | 2026-12-30 | fertig |
| `/website-fuer-kleinunternehmen/` | Kernseite | Website für kleine Unternehmen | ja | 2026-12-30 | fertig |
| `/website-fuer-selbststaendige/` | Kernseite | Website für Selbstständige | ja | 2026-12-30 | fertig |
| `/website-fuer-existenzgruender/` | Kernseite | Website für Existenzgründer | ja | 2026-12-30 | fertig |
| `/website-relaunch/` | Kernseite | Website Relaunch | ja | 2026-12-30 | fertig |
| `/landingpage-erstellen-lassen/` | Kernseite | Landingpage erstellen lassen | ja | 2026-12-30 | fertig |
| `/website-kosten/` | Kernseite | Was kostet eine Website | ja | 2026-12-30 | fertig |
| `/technisches-seo/` | Kernseite | technisches SEO | ja | 2026-12-30 | fertig |
| `/onpage-seo/` | Kernseite | OnPage SEO | ja | 2026-12-30 | fertig |
| `/lokales-seo/` | Kernseite | lokales SEO | ja | 2026-12-30 | fertig |
| `/google-ranking-verbessern/` | Kernseite | Google Ranking verbessern | ja | 2026-12-30 | fertig |
| `/seo-fuer-kleinunternehmen/` | Kernseite | SEO für kleine Unternehmen | ja | 2026-12-30 | fertig |
| `/ki-sichtbarkeit/` | Kernseite | Generative Engine Optimization | ja | 2026-12-30 | fertig |
| `/chatgpt-sichtbarkeit/` | Kernseite | in ChatGPT gefunden werden | ja | 2026-12-30 | fertig |
| `/tools/snippet-vorschau/` | Werkzeug | Snippet Generator | ja | 2026-12-30 | fertig |
| `/tools/ctr-rechner/` | Werkzeug | CTR berechnen | ja | 2026-12-30 | fertig |
| `/tools/json-ld-pruefer/` | Werkzeug | JSON-LD testen | ja | 2026-12-30 | fertig |
| `/tools/weiterleitungsplan/` | Werkzeug | 301 Weiterleitung Generator | ja | 2026-12-30 | fertig |
| `/tools/seo-briefing/` | Werkzeug | SEO Briefing Vorlage | ja | 2026-12-30 | fertig |
| `/tools/alt-text-checkliste/` | Werkzeug | Alt-Text schreiben | ja | 2026-12-30 | fertig |
| `/tools/relaunch-checkliste/` | Werkzeug | Relaunch Checkliste SEO | ja | 2026-12-30 | fertig |
| `/impressum/` | Pflichtseite | Pflichtseite | nein | 2026-12-30 | Entwurf, Rechtsprüfung offen |
| `/agb/` | Pflichtseite | Pflichtseite | nein | 2026-12-30 | Entwurf, Rechtsprüfung offen |
| `/datenschutz/` | Pflichtseite | Pflichtseite | nein | 2026-12-30 | Entwurf, Rechtsprüfung offen |
| `/branchen/fahrzeugaufbereitung/` | Branche | Website für die Branche | ja | 2026-12-30 | fertig |
| `/branchen/autowerkstatt/` | Branche | Website für die Branche | ja | 2026-12-30 | fertig |
| `/branchen/autohandel/` | Branche | Website für die Branche | ja | 2026-12-30 | fertig |
| `/branchen/fahrschule/` | Branche | Website für die Branche | ja | 2026-12-30 | fertig |
| `/branchen/dachdecker/` | Branche | Website für die Branche | ja | 2026-12-30 | fertig |
| `/branchen/elektriker/` | Branche | Website für die Branche | ja | 2026-12-30 | fertig |
| `/branchen/sanitaer-heizung/` | Branche | Website für die Branche | ja | 2026-12-30 | fertig |
| `/branchen/garten-landschaftsbau/` | Branche | Website für die Branche | ja | 2026-12-30 | fertig |
| `/branchen/gebaeudereinigung/` | Branche | Website für die Branche | ja | 2026-12-30 | fertig |
| `/branchen/umzugsunternehmen/` | Branche | Website für die Branche | ja | 2026-12-30 | fertig |
| `/branchen/manufakturen/` | Branche | Website für die Branche | ja | 2026-12-30 | fertig |
| `/branchen/friseur/` | Branche | Website für die Branche | ja | 2026-12-30 | fertig |
| `/branchen/kosmetikstudio/` | Branche | Website für die Branche | ja | 2026-12-30 | fertig |
| `/branchen/tattoo-studio/` | Branche | Website für die Branche | ja | 2026-12-30 | fertig |
| `/branchen/fitnessstudio/` | Branche | Website für die Branche | ja | 2026-12-30 | fertig |
| `/branchen/hundesalon/` | Branche | Website für die Branche | ja | 2026-12-30 | fertig |
| `/branchen/restaurant/` | Branche | Website für die Branche | ja | 2026-12-30 | fertig |
| `/branchen/cafe/` | Branche | Website für die Branche | ja | 2026-12-30 | fertig |
| `/branchen/kochschulen/` | Branche | Website für die Branche | ja | 2026-12-30 | fertig |
| `/branchen/hochzeitslocations/` | Branche | Website für die Branche | ja | 2026-12-30 | fertig |
| `/branchen/immobilienmakler/` | Branche | Website für die Branche | ja | 2026-12-30 | fertig |
| `/branchen/unternehmensberatung/` | Branche | Website für die Branche | ja | 2026-12-30 | fertig |
| `/branchen/sicherheitsdienst/` | Branche | Website für die Branche | ja | 2026-12-30 | fertig |
| `/branchen/fotograf/` | Branche | Website für die Branche | ja | 2026-12-30 | fertig |
| `/wissen/alt-texte/` | Wissen | alt texte schreiben | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/anfragen-messen/` | Wissen | anfragen über website messen | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/bot-zugriff-pruefen/` | Wissen | gptbot robots.txt oai-searchbot | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/core-web-vitals-verstehen/` | Wissen | core web vitals erklärt | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/domain-und-hosting/` | Wissen | unterschied domain hosting | ja | 2026-12-30 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/fehler-kleiner-unternehmen-website/` | Wissen | häufige fehler website kleine unternehmen | ja | 2026-12-30 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/google-findet-meine-website-nicht/` | Wissen | google findet meine website nicht | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/google-ki-suche-messen/` | Wissen | google ki suche messen search console | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/google-unternehmensprofil-einrichten/` | Wissen | google unternehmensprofil einrichten | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/inhalte-unternehmenswebsite/` | Wissen | inhalte unternehmenswebsite | ja | 2026-12-30 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/interne-links/` | Wissen | interne links setzen | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/keyword-recherche-kleine-unternehmen/` | Wissen | keyword recherche kleine unternehmen | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/ki-erwaehnungen-dokumentieren/` | Wissen | ki sichtbarkeit testen chatgpt | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/ki-suche/` | Wissen | geo generative engine optimization erklärt | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/laufende-kosten-website/` | Wissen | laufende kosten website | ja | 2026-12-30 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/lokale-leistungsseiten/` | Wissen | lokale landingpage erstellen | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/lokale-suche/` | Wissen | lokale suche google unternehmen | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/noindex-robots-canonical/` | Wissen | noindex robots.txt canonical unterschied | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/preise-auf-der-website/` | Wissen | preise auf website nennen | nein | 2026-12-30 | Entwurf |
| `/wissen/saisonale-schwankungen/` | Wissen | google klicks saisonale schwankungen | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/search-console-einrichten/` | Wissen | search console einrichten | nein | 2026-12-30 | Entwurf |
| `/wissen/seo-angebote-vergleichen/` | Wissen | seo angebote vergleichen | nein | 2026-12-30 | Entwurf |
| `/wissen/seo-audit-ablauf/` | Wissen | seo audit ablauf | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/seo-einmalig-oder-laufend/` | Wissen | seo optimierung einmalig | ja | 2026-12-30 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/seo-kosten-kleine-unternehmen/` | Wissen | seo kosten kleine unternehmen | ja | 2026-12-30 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/seo-und-geo-unterschied/` | Wissen | unterschied seo geo | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/seo/` | Wissen | was ist seo einfach erklärt | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/strukturierte-daten/` | Wissen | strukturierte daten einfach erklärt | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/suchintention-erkennen/` | Wissen | suchintention erkennen | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/titel-und-beschreibung-schreiben/` | Wissen | seitentitel meta beschreibung schreiben | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/viele-impressionen-wenige-klicks/` | Wissen | viele impressionen wenige klicks | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/wann-lohnt-sich-ein-relaunch/` | Wissen | wann website relaunch | ja | 2026-12-30 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/wann-reicht-ein-onepager/` | Wissen | onepager vorteile nachteile | ja | 2026-12-30 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/was-macht-eine-gute-website-aus/` | Wissen | was macht eine gute website aus | ja | 2026-12-30 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/website-fuer-handwerksbetriebe/` | Wissen | website handwerksbetrieb sinnvoll | ja | 2026-12-30 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/website-mobil-optimieren/` | Wissen | website mobil optimieren | ja | 2026-12-30 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/website-pflege/` | Wissen | website pflege aufwand | nein | 2026-12-30 | Entwurf |
| `/wissen/website-relaunch-seo-ablauf/` | Wissen | website relaunch seo | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/website-selbst-erstellen-oder-erstellen-lassen/` | Wissen | website selbst erstellen oder erstellen lassen | ja | 2026-12-30 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/website-uebernehmen/` | Wissen | website agentur wechseln | nein | 2026-12-30 | Entwurf |
| `/wissen/website-verbessern-oder-neu/` | Wissen | website verbessern oder neu | nein | 2026-12-30 | Entwurf |
| `/wissen/weiterleitungsplan-erstellen/` | Wissen | weiterleitungsplan erstellen | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/wie-lange-dauert-eine-website/` | Wissen | wie lange dauert website erstellung | ja | 2026-12-30 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/wie-lange-dauert-seo/` | Wissen | wie lange dauert seo | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
| `/wissen/zitierfaehige-antworten/` | Wissen | zitierfähige inhalte schreiben | ja | 2026-12-28 | fertig, Abnahme durch einen Menschen offen |
