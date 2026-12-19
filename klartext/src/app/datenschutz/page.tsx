import { LegalDraftNotice, Missing } from "@/components/ui/missing";
import { PageHero } from "@/components/ui/section";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Datenschutzerklärung | KLARTEXT", description: "Datenschutz bei KLARTEXT: welche Daten wir verarbeiten, wofür, wie lange, an welche Dienstleister (KI, Zahlung, Hosting) sie gehen und welche Rechte du hast.", path: "/datenschutz/", noindex: true });

export default function PrivacyPage() {
  return (
    <>
      <PageHero title="Datenschutzerklärung" />
      <div className="container-x max-w-3xl prose-kt">
        <LegalDraftNotice />
        <p>
          Der folgende Text beschreibt die tatsächliche technische Verarbeitung der Plattform, damit die rechtliche Ausarbeitung darauf aufbauen kann.
          Er ist keine geprüfte Datenschutzerklärung.
        </p>
        <h2>1. Verantwortlicher</h2>
        <p><Missing>Name, Anschrift, E-Mail des Verantwortlichen; ggf. Datenschutzbeauftragte/r</Missing></p>

        <h2>2. Analysen (Eingaben, Vorschau, Bericht)</h2>
        <ul>
          <li>Verarbeitete Daten: deine Antworten auf die Fragen, optional ein Foto (Glow-up-Check), die erzeugte Vorschau und der Bericht.</li>
          <li>Zweck: Erstellung der von dir angeforderten Analyse. <Missing>Rechtsgrundlage, insb. Art. 6 Abs. 1 lit. b DSGVO und – bei besonderen Kategorien – Art. 9 Abs. 2 lit. a DSGVO (ausdrückliche Einwilligung) prüfen</Missing></li>
          <li>Speicherung: verschlüsselt (AES-256-GCM). Der Zugriff erfolgt nur über deinen persönlichen Link oder dein Konto.</li>
          <li>Löschfristen: nicht gekaufte Analysen nach 72 Stunden; Eingaben und Foto gekaufter Analysen, sobald der Bericht erstellt ist; Berichte von Gästen nach 90 Tagen, mit Konto nach spätestens 365 Tagen oder früher auf deinen Wunsch.</li>
        </ul>

        <h2>3. KI-Verarbeitung durch Anthropic</h2>
        <p>
          Zur Erstellung der Analysen übermitteln wir deine Antworten (und ggf. das Foto) an die API der Anthropic PBC. <Missing>Auftragsverarbeitungsvertrag,
          Drittlandübermittlung (USA) und Garantien, Speicherdauer beim Anbieter, Hinweis auf Nicht-Nutzung zu Trainingszwecken – anhand der aktuellen
          Vertragsunterlagen des Anbieters prüfen</Missing>
        </p>

        <h2>4. Zahlungen über Stripe</h2>
        <p>
          Zahlungen werden über Stripe abgewickelt. Wir erhalten keine Kartendaten, sondern nur den Zahlungsstatus, ggf. deine E-Mail-Adresse und eine
          Zahlungsreferenz. Bestelldaten (Betrag, Datum, Produkt) bewahren wir im Rahmen gesetzlicher Aufbewahrungspflichten auf; die E-Mail-Adresse entfernen
          wir nach 90 Tagen aus unseren Bestelldaten. <Missing>Rechtsgrundlagen, Stripe-Datenschutzhinweise, Drittlandübermittlung</Missing>
        </p>

        <h2>5. Benutzerkonto</h2>
        <p>
          Bei Registrierung speichern wir E-Mail-Adresse und ein gehashtes Passwort (scrypt). Für die Anmeldung setzen wir ein technisch notwendiges
          Sitzungs-Cookie (<code>kt_session</code>, 30 Tage). Du kannst dein Konto jederzeit in den Einstellungen löschen.
        </p>

        <h2>6. Reichweitenmessung</h2>
        <p>
          Wir zählen Seitenaufrufe ohne Cookies, ohne Speicherung im Browser und ohne IP-Adresse. Gespeichert werden Datum, aufgerufener Pfad, die Domain
          der verweisenden Seite und ggf. Kampagnenparameter (utm_*). Bei aktivem „Do Not Track“ wird nichts gezählt. Aufbewahrung: ca. 13 Monate.
          <Missing>Rechtsgrundlage und Bewertung nach § 25 TDDDG prüfen</Missing>
        </p>

        <h2>7. Schutz vor Missbrauch</h2>
        <p>Zur Begrenzung automatisierter Anfragen speichern wir kurzzeitig einen nicht umkehrbaren Hashwert der IP-Adresse (höchstens 24 Stunden).</p>

        <h2>8. Hosting und E-Mail</h2>
        <p><Missing>Hosting-Anbieter, Datenbank-Anbieter (z. B. Supabase, Region), E-Mail-Versanddienst – jeweils mit AV-Vertrag</Missing></p>

        <h2>9. Deine Rechte</h2>
        <p>
          Auskunft, Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit, Widerspruch und Widerruf von Einwilligungen sowie Beschwerde bei einer
          Aufsichtsbehörde. <Missing>Zuständige Aufsichtsbehörde und Kontaktweg</Missing>
        </p>
      </div>
    </>
  );
}
