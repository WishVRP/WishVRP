# Kennzahlen für FMGR

Zählung nur mit `MEASURE_FUNNEL=true`: anonyme Tagessummen ohne Kennung, Adresse oder Inhalt.

| Kennzahl | Berechnung | Quelle |
|---|---|---|
| Abschlussquote des Checks | fertige Prüfungen ÷ gestartete Prüfungen | `funnel_daily` |
| Anfragequote | qualifizierte Anfragen ÷ fertige Prüfungen | `funnel_daily` und Status „In Prüfung“ oder weiter |
| Annahmequote | angenommene Angebote ÷ gesendete Angebote desselben Monats | Angebote |
| Arbeitszeit | Summe der Zeiteinträge je Projekt | Projekt |
| Deckungsbeitrag | Nettopreis − Fremdkosten − Zahlungskosten − Rücklage | Kalkulator |
| Erlös je Stunde | Deckungsbeitrag ÷ tatsächliche Stunden | Projekt |

Nicht jede Anfrage beginnt mit einem Check. Die Anfragequote zeigt deshalb ein Verhältnis und keinen Weg einzelner Menschen. Unter 100 Fällen nur Anzahlen berichten, keine Prozentwerte vergleichen.

Zuerst prüfen fünf Personen aus der Zielgruppe, ob sie Eingabe und Befunde verstehen. Varianten erst testen, wenn genug Fälle vorliegen.
