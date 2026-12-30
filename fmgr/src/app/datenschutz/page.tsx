import { Missing } from "@/components/missing";
import { PageHead } from "@/components/sections";
import { site } from "@/config/site";
import { coreMeta } from "@/lib/seo";
import { getBetreiber } from "@/lib/inhalte";
export const generateMetadata = () => coreMeta("/datenschutz/");
export default async function Page() {
  const o = await getBetreiber(), days = process.env.RETENTION_INQUIRY_DAYS || "180";
  return <><PageHead crumbs={[{ name: "Datenschutz", path: "/datenschutz/" }]} title="Datenschutz" intro="Was wir verarbeiten, wofür und wie lange." /><section className="sek hell"><div className="w"><div className="prosa schmal">
    {!site.approvals.privacy && <p className="hinweis warnung">Entwurf. Er beschreibt, was die Software tut. Rechtsgrundlagen, Hosting und Fristen müssen vor dem Livebetrieb fachlich geprüft werden.</p>}
    <h2>Verantwortlich</h2><p>{o.legalName ? <>{o.legalName}, {o.street}, {o.city}</> : <Missing what="Betreiberangaben" />}<br />{o.email && <a href={`mailto:${o.email}`}>{o.email}</a>}</p>
    <h2>Besuch der Website</h2><p>Beim Aufruf überträgt Ihr Browser technisch notwendige Daten, darunter die IP-Adresse. Ob und wie lange der Webserver sie protokolliert, hängt vom Hosting ab. {site.mode !== "live" && <Missing what="Hosting-Anbieter und Protokollfrist" />}</p><p>Wir setzen keine Werbe- oder Analyse-Cookies. Schriften, Skripte und Bilder kommen von unserem eigenen Server.</p>
    <h2>Website-Check</h2><p>Wir rufen die eingegebene Adresse, ihre robots.txt, die Sitemap und wenige weitere Seiten derselben Website ab. Das Ergebnis erscheint in Ihrem Browser. Adresse und Bericht speichern wir nicht. Um Missbrauch zu begrenzen, zählen wir Anfragen mit einem täglich wechselnden, nicht rückrechenbaren Schlüssel. Eine HTML-Datei wird nur in Ihrem Browser ausgewertet.</p>{site.features.pageSpeed && <p>Wenn Sie die Geschwindigkeitsmessung auswählen, senden wir die Adresse an Google PageSpeed Insights. Ohne Ihre Auswahl geschieht das nicht.</p>}
    <h2>Prüfbericht per E-Mail</h2><p>Nur auf Ihren Wunsch senden wir den Bericht an Ihre E-Mail-Adresse. Dafür speichern wir Adresse und Nachricht im Postausgang und löschen beide nach {days} Tagen. Hinweise per E-Mail bekommen Sie nur, wenn Sie das gesondert ankreuzen und den Link in unserer Bestätigungsmail anklicken. Jede dieser Nachrichten enthält einen Abmeldelink.</p>
    <h2>Anfrage und Kontakt</h2><p>Wir speichern, was Sie in Projektanfrage, Konfigurator, Supportanfrage oder Kontaktformular absenden: Angaben zum Projekt, Firma, Name, E-Mail-Adresse und, wenn Sie möchten, Ihre Telefonnummer. Wir nutzen sie für die Antwort und das Angebot. Anfragen ohne Auftrag löschen wir nach {days} Tagen. Für Aufträge und Rechnungen gelten gesetzliche Aufbewahrungsfristen.</p>
    <h2>Kundenbereich</h2><p>Für die Anmeldung setzen wir ein technisch notwendiges Sitzungs-Cookie. Es läuft nach sieben Tagen ab. Projektdaten sehen nur Sie, von Ihnen benannte Personen und wir. Dort hochgeladene Dateien und Nachrichten gehören zu Ihrem Projekt. Eigene Dateien können Sie selbst löschen. Bitte laden Sie keine Passwörter hoch.</p>
    <h2>Speicherung in Ihrem Browser</h2><p>Der Konfigurator merkt sich Ihre Auswahl, die Designgalerie Ihre Favoriten und die Relaunch-Checkliste Ihren Stand. Das geschieht nur in Ihrem Browser. Wenn Sie Befunde in die Anfrage übernehmen, liegen sie bis dahin im Sitzungsspeicher. Alles können Sie jederzeit löschen.</p>
    {site.features.funnel && <><h2>Anonyme Zählung</h2><p>Wir zählen pro Tag, wie oft bestimmte Schritte vorkommen, zum Beispiel ein gestarteter Website-Check, ein geöffnetes Designkonzept oder eine gesendete Anfrage. Gespeichert werden nur Tag, Schritt und Anzahl. Dabei entsteht kein Bezug zu einzelnen Personen oder Adressen.</p></>}
    <h2>Ihre Rechte</h2><p>Sie können Auskunft, Berichtigung, Löschung, Einschränkung und Übertragung verlangen und der Verarbeitung widersprechen. Außerdem können Sie sich bei einer Datenschutzaufsichtsbehörde beschweren.</p>
  </div></div></section></>;
}
