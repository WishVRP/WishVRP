import Link from "next/link";
import { Faq, PageHead } from "@/components/sections";
import { errorText } from "@/lib/check/messages";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/faq/");
export default function Page() {
  return (
    <>
      <PageHead crumbs={[{ name: "FAQ", path: "/faq/" }]} title="Wobei hakt es?"><p className="reihe"><a href="#check">SEO-Check</a><a href="#zugaenge">Zugänge geben</a><a href="#auftrag">Anfrage und Auftrag</a><a href="#bereich">Kundenbereich</a></p></PageHead>
      <section className="sek hell" id="check"><div className="w zweiteilig"><div className="stapel haft"><h2>SEO-Check</h2><p className="leise">Diese Meldungen können erscheinen. <Link href="/seo-check/methodik/">Alle Regeln</Link></p></div>
        <Faq items={[...(["robots", "zeit", "dns", "status", "ziel", "netz"] as const).map((k) => ({ q: errorText[k].titel, a: <p>{errorText[k].text}</p> })), { q: "So speichern Sie eine Seite als HTML-Datei", a: <p>Öffnen Sie die Seite am Computer im Browser. Drücken Sie Strg + S, am Mac Cmd + S. Wählen Sie „Nur HTML“ und laden Sie die Datei im SEO-Check. Die Auswertung geschieht in Ihrem Browser.</p> }]} /></div></section>
      <section className="sek papier" id="zugaenge"><div className="w zweiteilig"><div className="stapel haft"><h2>Zugänge geben, ohne Passwörter zu teilen</h2><p>Fast jeder Dienst kann weitere Personen einladen. Sie behalten die Kontrolle und können uns jederzeit entfernen.</p></div>
        <Faq items={[
          { q: "Google Search Console", a: <p>Unter „Einstellungen“ und „Nutzer und Berechtigungen“ eine Person hinzufügen. Für die Auswertung genügt „Eingeschränkt“, für Einreichungen brauchen wir „Uneingeschränkt“.</p> },
          { q: "Google-Unternehmensprofil", a: <p>In den Einstellungen des Profils unter „Personen und Zugriff“ einladen. Die Rolle „Administrator“ reicht. Inhaber bleiben Sie.</p> },
          { q: "WordPress und andere Systeme", a: <p>Legen Sie einen eigenen Benutzer mit unserer E-Mail-Adresse an. In WordPress heißt der Bereich „Benutzer“. Das Passwort legen wir über den Einladungslink selbst fest.</p> },
          { q: "Hosting", a: <p>Viele Anbieter erlauben Mitarbeiter- oder Agenturzugänge. Gibt es das bei Ihnen nicht, besprechen wir einen begrenzten Zugang, zum Beispiel nur für den Webspace.</p> },
        ]} /></div></section>
      <section className="sek hell" id="auftrag"><div className="w zweiteilig"><div className="stapel haft"><h2>Anfrage und Auftrag</h2></div>
        <Faq items={[
          { q: "Ist eine Anfrage verbindlich?", a: <p>Nein. Sie erhalten ein Angebot. Erst wenn Sie es annehmen, entsteht ein Auftrag.</p> },
          { q: "Der Link zum Angebot ist abgelaufen", a: <p>Jedes Angebot nennt eine Frist. Danach fragen Sie über den <Link href="/kontakt/">Kontakt</Link> ein aktuelles an.</p> },
          { q: "Es kam keine Bestätigung", a: <p>Sehen Sie im Spam-Ordner nach. Haben Sie eine Nummer mit „FM-“ erhalten, ist die Anfrage gespeichert.</p> },
          { q: "Kann ich eine Anfrage löschen lassen?", a: <p>Ja. Nennen Sie uns die Nummer über das <Link href="/kontakt/">Kontaktformular</Link>.</p> },
        ]} /></div></section>
      <section className="sek papier" id="bereich"><div className="w zweiteilig"><div className="stapel haft"><h2>Kundenbereich</h2><p><Link className="pfeil-link" href="/anmelden/">Zur Anmeldung <span aria-hidden="true">→</span></Link></p></div>
        <Faq items={[
          { q: "Wie bekomme ich Zugang?", a: <p>Nach der Annahme eines Angebots erhalten Sie eine persönliche Einladung per E-Mail. Der Link gilt sieben Tage und nur einmal.</p> },
          { q: "Ich habe mein Passwort vergessen", a: <p>Schreiben Sie uns von Ihrer hinterlegten Adresse. Wir setzen den Zugang zurück und senden eine neue Einladung. Passwörter sehen und verschicken wir nie.</p> },
          { q: "Kann ich den Zugang zusätzlich absichern?", a: <p>Ja. Nach der Anmeldung finden Sie unter „Zweiter Faktor“ die Einrichtung mit einer Authenticator-App.</p> },
        ]} /></div></section>
    </>
  );
}
