import Link from "next/link";
import { StatusIcon } from "@/components/ui/icons";
import { statusText } from "@/lib/check/messages";
import type { Finding, Report, Status } from "@/lib/check/types";
import { ReportActions } from "./report-actions";

const datum = (iso: string) => new Intl.DateTimeFormat("de-DE", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Berlin" }).format(new Date(iso));
export const StatusBadge = ({ s }: { s: Status }) => <span className="status" data-s={s}><StatusIcon s={s} />{statusText[s]}</span>;

const urteil = (r: Report) => { const n = r.findings.filter((f) => f.status === "offen").length, w = r.gesamt ?? 0; return n === 0 ? "Bei den prüfbaren Kriterien haben wir nichts Offenes gefunden." : w >= 85 ? "Gute Grundlage. Wenige Punkte sind noch offen." : w >= 60 ? "Die Grundlage steht. Einige Punkte kosten Sie vermutlich Sichtbarkeit." : "Hier gibt es an mehreren Stellen deutlich zu tun."; };

export function ReportSummary({ report, headingId, as: H = "h2" }: { report: Report; headingId?: string; as?: "h1" | "h2" }) {
  const none = report.checkable === 0;
  return (
    <div className="ergebnis-kopf stapel">
      <H id={headingId} tabIndex={-1}>{none ? "Diese Seite ließ sich nicht bewerten" : report.gesamt === null ? `${report.fulfilled} von ${report.checkable} prüfbaren Kriterien erfüllt` : <>{report.gesamt} <span className="von">von 100</span></>}</H>
      {!none && <p className="vor">{urteil(report)}</p>}
      {!none && <ul className="teilwerte">{report.teilwerte.map((t) => <li key={t.key}><span>{t.name}{t.key === "ki" && <span className="leise klein"> (eigener FMGR-Prüfwert)</span>}</span>{t.wert === null ? <span className="leise">nicht geprüft</span> : <><b>{t.wert}</b><meter min={0} max={100} low={50} high={80} optimum={100} value={t.wert} aria-label={`${t.name}: ${t.wert} von 100`} /></>}</li>)}</ul>}
      {!none && <p className="kennzahl"><span><b>{report.fulfilled} von {report.checkable}</b> prüfbaren Kriterien erfüllt</span>{report.website && <span><b>{report.website.seiten.length}</b> {report.website.seiten.length === 1 ? "Seite" : "Seiten"} und <b>{report.website.links.geprueft}</b> interne Links geprüft</span>}</p>}
      <p className="kennzahl klein"><span>Geprüft: <b>{report.meta.mode === "datei" ? "Ihre HTML-Datei" : report.meta.shownUrl}</b></span><span>{datum(report.checkedAt)}</span></p>
      {report.meta.truncated && <p className="hinweis klein">Die Seite ist sehr umfangreich. Wir haben nur den Anfang ausgewertet, das Ergebnis ist daher unvollständig.</p>}
    </div>
  );
}

export type CheckPreise = { seo: string; seoSeiten: number; ab: string };
/** Nur bei erkennbarem Bedarf. Ist wenig offen, sagen wir das. */
function Empfehlung({ r, p }: { r: Report; p: CheckPreise }) {
  if (r.gesamt === null || r.meta.mode === "demo") return null;
  const offen = r.findings.filter((f) => f.status === "offen"), g = r.website?.groesse, gross = g && g.basis === "sitemap" && g.zahl > p.seoSeiten, mobil = offen.some((f) => f.id === "viewport");
  const last = offen.reduce((a, f) => a + f.gewicht, 0);
  return (
    <section className="sek hell" aria-labelledby="empf"><div className="w zweiteilig">
      <div className="stapel">
        <h2 id="empf">{last < 12 ? "Eine Optimierung brauchen Sie wahrscheinlich nicht" : mobil ? "Eine neue Website könnte sinnvoller sein" : "Das können wir für Sie übernehmen"}</h2>
        {g && <p>{g.basis === "sitemap" ? `Ihre Sitemap nennt ${g.sicher ? "" : "mindestens "}${g.zahl} ${g.zahl === 1 ? "Inhaltsseite" : "Inhaltsseiten"}.` : `Wir haben mindestens ${g.zahl} ${g.zahl === 1 ? "Inhaltsseite" : "Inhaltsseiten"} gefunden. Ohne auswertbare Sitemap ist das nur eine Untergrenze.`} <span className="leise">Dateien, Suchergebnisse, Archive, Adressen mit Parametern und Rechtstexte zählen wir nicht mit. Die endgültige Zahl prüfen wir vor dem Angebot.</span></p>}
      </div>
      <div className="stapel karte-angebot">
        {last < 12 ? <><p>Es sind nur kleinere Punkte offen. Die Maßnahmen oben können Sie meist selbst umsetzen. Möchten Sie trotzdem mehr Sichtbarkeit, sind eher neue Inhalte gefragt als Technik.</p><p><Link className="pfeil-link" href="/wissen/">Anleitungen ansehen <span aria-hidden="true">→</span></Link></p></>
          : gross ? <><p>Mit mehr als {p.seoSeiten} Inhaltsseiten passt Ihre Website nicht in den Festpreis. Wir rechnen den Umfang aus und nennen Ihnen vorab einen festen Betrag.</p><p><Link className="knopf" href="/website-planen/?hilfe=seo&umfang=mehr">Individuelles Angebot erhalten</Link></p></>
          : mobil ? <><p>Die Seite ist nicht für Smartphones vorbereitet. Das lässt sich in alten Systemen oft nur schwer nachrüsten. Eine neue Website gibt es ab {p.ab} einmalig.</p><p className="reihe"><Link className="knopf" href="/website-planen/">Jetzt meinen Preis berechnen</Link><Link className="pfeil-link" href="/website-relaunch/">Wann lohnt ein Relaunch?</Link></p></>
          : <><h3>SEO &amp; GEO Komplettoptimierung</h3><p className="betrag-z">{p.seo} <span className="klein">einmalig, bis zu {p.seoSeiten} bestehende Seiten, ohne Folgekosten durch uns</span></p><p>Wir gehen die offenen Punkte auf allen geeigneten Seiten durch und dokumentieren jede Änderung.</p><p className="reihe"><Link className="knopf" href="/website-planen/?hilfe=seo">Website für {p.seo} optimieren lassen</Link><Link className="pfeil-link" href="/seo-geo-optimierung/">Umfang ansehen</Link></p></>}
      </div>
    </div></section>
  );
}

export function ReportDetails({ report, preise }: { report: Report; preise: CheckPreise }) {
  const erfolge = report.findings.filter((f) => f.status === "erfuellt").sort((a, b) => b.gewicht - a.gewicht).slice(0, 6);
  const groups = [...new Set(report.findings.map((f) => f.group))];
  const n = report.tasks.length;
  return (
    <>
      <section className="pruefbericht sek hell" aria-labelledby="aufgaben-titel">
        <div className="w">
          <div className="kopf">
            <h2 id="aufgaben-titel">{n ? (n === 1 ? "Das würden wir zuerst angehen" : `Diese ${n === 3 ? "drei" : "zwei"} Punkte würden wir zuerst angehen`) : "Keine offenen Punkte bei den prüfbaren Kriterien"}</h2>
            <p className="leise">{n ? "Sortiert nach möglicher Auswirkung. Der Aufwand ist eine Schätzung für eine einzelne Seite." : "Bei den automatisch prüfbaren Kriterien haben wir nichts gefunden. Ob Inhalt und Angebot überzeugen, zeigt erst eine Prüfung durch einen Menschen."}</p>
          </div>
          {n > 0 && <ol className="aufgaben">{report.tasks.map((t) => <Task key={t.id} t={t} />)}</ol>}
          {erfolge.length > 0 && <div className="erfolge"><h3>Das läuft schon gut</h3><ul className="liste">{erfolge.map((f) => <li key={f.id}>{f.title}</li>)}</ul></div>}
          <ReportActions report={report} />
        </div>
      </section>
      <Empfehlung r={report} p={preise} />
      <section className="pruefbericht sek papier" aria-labelledby="alle-titel">
        <div className="w">
          <div className="kopf"><h2 id="alle-titel">Alle Kriterien im Einzelnen</h2><p className="leise">„Nicht anwendbar“ und „Nicht erkennbar“ zählen nicht in das Ergebnis. Regelstand {report.version}. <Link href="/seo-check/methodik/">So prüfen wir</Link></p></div>
          <div className="stapel">
            {groups.map((g) => (
              <div key={g}>
                <h3 style={{ marginBlock: "2rem .8rem" }}>{g}</h3>
                <ul className="regeln">
                  {report.findings.filter((f) => f.group === g).map((f) => (
                    <li key={f.id}><StatusBadge s={f.status} /><div><strong>{f.title}</strong><p className="leise">{f.befund} {f.beleg && <span className="beleg">{f.beleg}</span>}</p>{f.status === "offen" && f.massnahme && <p className="klein">Vorschlag: {f.massnahme}</p>}</div></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {report.speed && <Speed s={report.speed} />}
          <div style={{ marginTop: "3.5rem" }} className="stapel">
            <h3>Diese Fragen kann keine Kurzprüfung beantworten</h3>
            <ul className="regeln">{report.manual.map((m) => <li key={m.frage}><StatusBadge s="manuell" /><div><strong>{m.frage}</strong><p className="leise">{m.weg}</p></div></li>)}</ul>
          </div>
        </div>
      </section>
    </>
  );
}

function Task({ t }: { t: Finding }) {
  return (
    <li>
      <div>
        <h3>{t.title}</h3>
        <p>{t.befund} {t.beleg && <span className="beleg">{t.beleg}</span>}</p>
        <dl>
          <div><dt>Mögliche Auswirkung</dt><dd>{t.auswirkung}</dd></div>
          <div><dt>Konkrete Maßnahme</dt><dd>{t.massnahme}</dd></div>
          <div><dt>Geschätzter Aufwand</dt><dd>{t.aufwand}</dd></div>
        </dl>
      </div>
    </li>
  );
}

function Speed({ s }: { s: NonNullable<Report["speed"]> }) {
  const sec = (v?: number) => (v === undefined ? "nicht verfügbar" : `${(v / 1000).toLocaleString("de-DE", { maximumFractionDigits: 1 })} s`);
  const cls = (v?: number) => (v === undefined ? "nicht verfügbar" : v.toLocaleString("de-DE", { maximumFractionDigits: 2 }));
  return (
    <div style={{ marginTop: "3.5rem" }} className="stapel">
      <h3>Geschwindigkeit laut Google PageSpeed Insights</h3>
      <p className="leise">Labordaten stammen aus einem simulierten Aufruf. Felddaten stammen von echten Chrome-Nutzern, falls genügend vorliegen.</p>
      <div className="tab-rahmen" tabIndex={0} role="region" aria-label="Tabelle"><table className="tab">
        <thead><tr><th scope="col">Messwert</th><th scope="col">Labor</th><th scope="col">Feld</th></tr></thead>
        <tbody>
          <tr><th scope="row">Größter Inhalt sichtbar (LCP)</th><td>{sec(s.lab?.lcpMs)}</td><td>{sec(s.field?.lcpMs)}</td></tr>
          <tr><th scope="row">Reaktion auf Eingaben (INP)</th><td>im Labor nicht messbar</td><td>{s.field?.inpMs === undefined ? "nicht verfügbar" : `${Math.round(s.field.inpMs)} ms`}</td></tr>
          <tr><th scope="row">Sprünge im Layout (CLS)</th><td>{cls(s.lab?.cls)}</td><td>{cls(s.field?.cls)}</td></tr>
        </tbody>
      </table></div>
    </div>
  );
}
