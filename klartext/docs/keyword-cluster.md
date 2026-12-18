# Keyword-Cluster KLARTEXT

Stand: 19.12.2026. Grundlage sind alle Keywords, die im Projekt verwendet werden: Frontmatter der 22 Ratgeber-Artikel und Primär-Keywords der 10 Landingpages.
**98 Keywords verarbeitet → 97 nach Bereinigung** („besser streiten“ und „besser streiten Beziehung“ zusammengeführt) **→ 10 Cluster.**

Suchvolumen und Schwierigkeit sind **nicht** gemessen: Die Verbindung zum Keyword-Tool ist fehlgeschlagen. Die Priorisierung beruht auf Geschäftswert (Nähe zum Produkt) und Suchabsicht. Nach dem Livegang mit Search Console prüfen.

## Grundregel gegen Kannibalisierung

| Seitentyp | Suchabsicht | Keyword-Muster | Beispiel |
|---|---|---|---|
| Landingpage `/{kategorie}/{thema}/` | transaktional | „… Test“, „… analysieren lassen“, „… online“ | Red Flag Test |
| Ratgeber `/ratgeber/{slug}/` | informativ | „… was tun“, „… erkennen“, „… Ursachen“ | Red Flags Beziehung |
| Produktseite `/analysen/{slug}/` | Marke/transaktional | Produktname | Relationship Check |

Landingpage und Ratgeber eines Themas verlinken sich gegenseitig („Hintergrund im Ratgeber“ ↔ Produkt-CTA).
`tests/unit/keywords.test.ts` verhindert doppelte Primär-Keywords und doppelte Titles, prüft Description-Längen und tote Ratgeber-Links.

### Behobene Konflikte (19.12.2026)

| Keyword vorher doppelt | Landingpage neu (transaktional) | Ratgeber (informativ) |
|---|---|---|
| Partner zieht sich zurück | Partner zieht sich zurück **Test** | Partner zieht sich zurück |
| Situationship | Situationship **Test** | Situationship |
| Red Flags / „ist das noch normal“ | Red Flag **Test** | Red Flags Beziehung |
| immer wieder dieselben Situationen | Verhaltensmuster **Test** | eigene Muster erkennen |
| Ziele finden (Title wortgleich!) | Lebensziele **Test** | Ziele finden |
| persönlicher Stil finden | Stilberatung **online** | Glow-up starten |
| Nachricht deuten | Nachricht **analysieren lassen** / Flirt Nachricht deuten | er schreibt nur noch kurz |

Außerdem drei Landingpage-Descriptions über 160 Zeichen gekürzt.

---

## Keyword Clusters

### 1. Beziehungskommunikation (Pillar) – informativ
**Inhalt:** Pillar-Guide + 2 Vorlagen · **Primär-KW:** Kommunikation in der Beziehung

| Keyword | Rolle | Ziel-URL |
|---|---|---|
| Kommunikation in der Beziehung | Primär | /ratgeber/kommunikation-in-der-beziehung/ |
| Kommunikation verbessern Beziehung | Sekundär | ″ |
| Paarkommunikation | Sekundär | ″ |
| aneinander vorbeireden | Unterstützend | ″ |
| Ich-Botschaften Beispiele | Primär (Unterseite) | /ratgeber/ich-botschaften-beispiele/ |
| Ich-Botschaften Beziehung · Du-Botschaften vermeiden · Vorwürfe vermeiden | Unterstützend | ″ |
| schwieriges Gespräch Partner | Primär (Unterseite) | /ratgeber/schwieriges-gespraech-partner-vorlage/ |
| Gespräch Partner Vorlage · Problem ansprechen Beziehung · Gesprächsleitfaden Beziehung | Unterstützend | ″ |

### 2. Streit & Konflikte – informativ
**Inhalt:** 2 Ratgeber · **Primär-KW:** Streit in der Beziehung

| Keyword | Rolle | Ziel-URL |
|---|---|---|
| immer gleicher Streit Beziehung | Primär | /ratgeber/immer-gleicher-streit-beziehung/ |
| Streit in der Beziehung · wiederkehrende Konflikte · besser streiten | Sekundär | ″ |
| ist Streit in der Beziehung normal | Primär | /ratgeber/mythen-streit-beziehung/ |
| Mythen Streit Beziehung · Streitkultur Paare | Unterstützend | ″ |

### 3. Rückzug, Nähe & Distanz – informativ + transaktional
**Inhalt:** 3 Ratgeber + 2 Landingpages · **Primär-KW:** Partner zieht sich zurück

| Keyword | Rolle | Ziel-URL |
|---|---|---|
| Partner zieht sich zurück | Primär | /ratgeber/partner-zieht-sich-zurueck-was-tun/ |
| emotionaler Rückzug Beziehung · Partner distanziert · Partner redet nicht mehr mit mir | Sekundär | ″ |
| Partner zieht sich zurück Test | Primär (transaktional) | /beziehung/partner-zieht-sich-zurueck/ |
| Partner verhält sich anders | Primär (transaktional) | /beziehung/partner-verhaelt-sich-anders/ |
| Nähe und Distanz Beziehung | Primär | /ratgeber/naehe-und-distanz-beziehung/ |
| mehr Freiraum in der Beziehung · Partner braucht Abstand · Bedürfnis nach Nähe | Unterstützend | ″ |
| Bindungsangst Anzeichen | Primär | /ratgeber/bindungsangst-anzeichen/ |
| Bindungsangst erkennen · Bindungsangst Partner · Angst vor Nähe | Unterstützend | ″ |

### 4. Nachrichten & Funkstille – informativ + transaktional
**Inhalt:** 3 Ratgeber + 2 Landingpages · **Primär-KW:** Nachricht analysieren lassen

| Keyword | Rolle | Ziel-URL |
|---|---|---|
| Nachricht analysieren lassen | Primär (transaktional) | /beziehung/nachrichten-analysieren/ |
| Flirt Nachricht deuten | Primär (transaktional) | /dating/nachricht-verstehen/ |
| er schreibt nur noch kurz | Primär | /ratgeber/kurze-nachrichten-was-bedeuten-sie/ |
| kurze Nachrichten Bedeutung · ok mit Punkt · Nachricht richtig deuten | Unterstützend | ″ |
| Ghosting was tun | Primär | /ratgeber/ghosting-was-tun/ |
| er meldet sich nicht mehr · geghostet werden · Funkstille Dating | Sekundär | ″ |
| er meldet sich nach Wochen wieder | Primär | /ratgeber/er-meldet-sich-nach-wochen-wieder/ |
| Ghoster meldet sich wieder · nach Funkstille antworten · was antworten nach Ghosting | Unterstützend | ″ |

### 5. Situationship – informativ + transaktional
**Inhalt:** Ratgeber + Landingpage · **Primär-KW:** Situationship

| Keyword | Rolle | Ziel-URL |
|---|---|---|
| Situationship | Primär | /ratgeber/situationship-klaeren/ |
| Situationship beenden · Situationship klären · was sind wir Gespräch | Sekundär | ″ |
| Situationship Test | Primär (transaktional) | /dating/situationship-klarheit/ |

### 6. Warnsignale & Sicherheit – informativ + transaktional
**Inhalt:** 3 Ratgeber + Landingpage · **Primär-KW:** Red Flags Beziehung

| Keyword | Rolle | Ziel-URL |
|---|---|---|
| Red Flags Beziehung | Primär | /ratgeber/red-flags-beziehung-erkennen/ |
| Warnsignale Beziehung · toxische Beziehung erkennen · ist das noch normal | Sekundär | ″ |
| Red Flag Test | Primär (transaktional) | /beziehung/red-flags-erkennen/ |
| Love Bombing erkennen | Primär | /ratgeber/love-bombing-erkennen/ |
| Love Bombing Anzeichen · Love Bombing Dating · zu schnell verliebt | Unterstützend | ″ |
| Eifersucht Beziehung | Primär | /ratgeber/eifersucht-beziehung/ |
| Eifersucht überwinden · Partner ist eifersüchtig · Eifersucht oder Kontrolle | Unterstützend | ″ |

### 7. Selbstkenntnis & Persönlichkeit – informativ + transaktional
**Inhalt:** Ratgeber + 2 Landingpages · **Primär-KW:** Persönlichkeitstest

| Keyword | Rolle | Ziel-URL |
|---|---|---|
| Persönlichkeitstest | Primär (transaktional) | /persoenlichkeit/persoenlichkeitstest/ |
| Verhaltensmuster Test | Primär (transaktional) | /persoenlichkeit/immer-wieder-dieselben-muster/ |
| eigene Muster erkennen | Primär | /ratgeber/eigene-muster-erkennen/ |
| immer wieder dieselben Situationen · Verhaltensmuster ändern · Selbstreflexion | Sekundär | ″ |

### 8. Stil & Glow-up – informativ + transaktional
**Inhalt:** 2 Ratgeber + Landingpage · **Primär-KW:** Stilberatung online

| Keyword | Rolle | Ziel-URL |
|---|---|---|
| Stilberatung online | Primär (transaktional) | /glowup/persoenlicher-stil/ |
| Glow-up starten | Primär | /ratgeber/glow-up-ohne-druck/ |
| Glow-up Plan · persönlicher Stil finden · Selbstpflege Routine | Sekundär | ″ |
| welche Farben stehen mir | Primär | /ratgeber/welche-farben-stehen-mir/ |
| Farbberatung · Farbtyp bestimmen · Kleidung Farben kombinieren | Sekundär | ″ |

### 9. Lebensziele & Neustart – informativ + transaktional
**Inhalt:** 2 Ratgeber + Landingpage · **Primär-KW:** Ziele finden

| Keyword | Rolle | Ziel-URL |
|---|---|---|
| Lebensziele Test | Primär (transaktional) | /leben/ziele-finden/ |
| Ziele finden | Primär | /ratgeber/ziele-finden-die-zu-dir-passen/ |
| was will ich im Leben · Lebensziele finden · persönliche Ziele setzen | Sekundär | ″ |
| 30 Tage Plan | Primär | /ratgeber/neustart-30-tage-plan/ |
| Neustart im Leben · ich stecke fest · Leben neu ordnen | Sekundär | ″ |

### 10. Hilfe finden & Vergleich – kommerziell
**Inhalt:** Vergleich + kaufnaher Guide · **Primär-KW:** Beziehungstest online

| Keyword | Rolle | Ziel-URL |
|---|---|---|
| Beziehungstest online | Primär | /ratgeber/beziehungs-check-online/ |
| Beziehungs-Check online · Beziehungsanalyse KI · Beziehung analysieren lassen | Sekundär | ″ → Produkt /analysen/relationship-check/ |
| Paarberatung oder Coaching | Primär | /ratgeber/paarberatung-coaching-oder-ki/ |
| Paarberatung Kosten · Paartherapie oder Paarberatung · Hilfe bei Beziehungsproblemen | Sekundär | ″ |

---

## Priority Ranking

Kriterien: Nähe zum Kauf, Produktbezug, vermutete Schwierigkeit (ohne Messdaten).

| # | Cluster | Content-Typ | Primär-Keyword | Begründung |
|---|---|---|---|---|
| 1 | Nachrichten & Funkstille | Landingpages + Ratgeber | Nachricht analysieren lassen | Günstigstes Produkt (0,99 €), sehr häufiger Anlass, klare Kaufabsicht |
| 2 | Rückzug, Nähe & Distanz | Landingpages + Ratgeber | Partner zieht sich zurück | Kernthema des Beziehungs-Checks |
| 3 | Hilfe finden & Vergleich | Vergleich + kaufnaher Guide | Beziehungstest online | Kaufnah, trägt direkt zur Conversion bei |
| 4 | Warnsignale & Sicherheit | Ratgeber + Landingpage | Red Flags Beziehung | Hohes Interesse; sensibel, daher fachlich prüfen |
| 5 | Situationship | Ratgeber + Landingpage | Situationship | Aktuelles Thema, enger Wettbewerb wahrscheinlich geringer |
| 6 | Beziehungskommunikation | Pillar + Vorlagen | Kommunikation in der Beziehung | Bündelt die interne Verlinkung, langfristige Autorität |
| 7 | Streit & Konflikte | Ratgeber | Streit in der Beziehung | Unterstützt den Pillar |
| 8 | Selbstkenntnis & Persönlichkeit | Landingpages + Ratgeber | Persönlichkeitstest | Höchster Produktpreis; „Persönlichkeitstest“ vermutlich stark umkämpft |
| 9 | Lebensziele & Neustart | Landingpage + Ratgeber | Ziele finden | Saisonal stark (Jahreswechsel) – vor Januar priorisieren |
| 10 | Stil & Glow-up | Landingpage + Ratgeber | Stilberatung online | Starke Konkurrenz durch Mode- und Beauty-Medien |

## Lücken (Ideen, ungeprüft – vor Umsetzung mit Daten validieren)

- **Beziehungspause** (Cluster 3): Nähe/Distanz und Rückzug, eigener Ratgeber
- **Nachricht ohne Emoji / zu spät antworten** (Cluster 4): Long-Tail-Ratgeber zum Message Decoder
- **Gute Vorsätze / Neujahr Ziele** (Cluster 9): saisonaler Artikel für den Life-Check, Veröffentlichung im Dezember
- **Valentinstag ohne Druck** (Cluster 3 bzw. 1): saisonal, Februar
- **Gaslighting erkennen** (Cluster 6): hoch sensibel; nur mit fachlicher Prüfung und klarer Abgrenzung (Verhalten statt Etikett)

Bewusst **nicht** besetzt: „Soll ich mich trennen“ und ähnliche Entscheidungs-Keywords. Die Analysen geben ausdrücklich keine Trennungsempfehlungen.
