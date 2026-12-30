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
    <h2>SEO-Check</h2><p>Wir rufen die von Ihnen eingegebene Adresse einmal ab und zeigen das Ergebnis in Ihrem Browser. Adresse und Bericht speichern wir nicht. Um Missbrauch zu begrenzen, zählen wir Anfragen mit einem täglich wechselnden, nicht rückrechenbaren Schlüssel. Eine HTML-Datei wird nur in Ihrem Browser ausgewertet.</p>{site.features.pageSpeed && <p>Wenn Sie die Geschwindigkeitsmessung auswählen, senden wir die Adresse an Google PageSpeed Insights. Ohne Ihre Auswahl geschieht das nicht.</p>}
    <h2>Anfrage und Kontakt</h2><p>Wir speichern, was Sie absenden: Angaben zum Projekt, Firma, Name, E-Mail-Adresse und, wenn Sie möchten, Ihre Telefonnummer. Wir nutzen sie für die Antwort und das Angebot. Anfragen ohne Auftrag löschen wir nach {days} Tagen. Für Aufträge und Rechnungen gelten gesetzliche Aufbewahrungsfristen.</p>
    <h2>Kundenbereich</h2><p>Für die Anmeldung setzen wir ein technisch notwendiges Sitzungs-Cookie. Es läuft nach sieben Tagen ab. Projektdaten sehen nur Sie, von Ihnen benannte Personen und wir.</p>
    <h2>Speicherung in Ihrem Browser</h2><p>Die Relaunch-Checkliste merkt sich Ihren Stand im Browser. Wenn Sie Befunde in die Anfrage übernehmen, liegen sie bis dahin im Sitzungsspeicher. Beides können Sie jederzeit löschen.</p>
    {site.features.funnel && <><h2>Anonyme Zählung</h2><p>Wir zählen pro Tag, wie viele Prüfungen begonnen und abgeschlossen und wie viele Anfragen gesendet wurden. Dabei entsteht kein Bezug zu einzelnen Personen oder Adressen.</p></>}
    <h2>Ihre Rechte</h2><p>Sie können Auskunft, Berichtigung, Löschung, Einschränkung und Übertragung verlangen und der Verarbeitung widersprechen. Außerdem können Sie sich bei einer Datenschutzaufsichtsbehörde beschweren.</p>
  </div></div></section></>;
}
