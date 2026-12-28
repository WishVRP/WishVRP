import Link from "next/link";
import { StatusIcon } from "@/components/ui/icons";
import { statusText } from "@/lib/check/messages";
import type { Finding, Report, Status } from "@/lib/check/types";
import { ReportActions } from "./report-actions";

const datum = (iso: string) => new Intl.DateTimeFormat("de-DE", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Berlin" }).format(new Date(iso));
export const StatusBadge = ({ s }: { s: Status }) => <span className="status" data-s={s}><StatusIcon s={s} />{statusText[s]}</span>;

export function ReportSummary({ report, headingId, as: H = "h2" }: { report: Report; headingId?: string; as?: "h1" | "h2" }) {
  const none = report.checkable === 0;
  return (
    <div className="ergebnis-kopf stapel">
      <H id={headingId} tabIndex={-1}>{none ? "Diese Seite ließ sich nicht bewerten" : `${report.fulfilled} von ${report.checkable} prüfbaren Kriterien erfüllt`}</H>
      <p className="kennzahl"><span><b>{report.openChecks}</b> offene Prüfungen, die nur Sie oder ein Mensch beantworten können</span></p>
      <p className="kennzahl klein"><span>Geprüft: <b>{report.meta.mode === "datei" ? "Ihre HTML-Datei" : report.meta.shownUrl}</b></span><span>{datum(report.checkedAt)}</span></p>
      {report.meta.truncated && <p className="hinweis klein">Die Seite ist sehr umfangreich. Wir haben nur den Anfang ausgewertet, das Ergebnis ist daher unvollständig.</p>}
    </div>
  );
}

export function ReportDetails({ report }: { report: Report }) {
  const groups = [...new Set(report.findings.map((f) => f.group))];
  const n = report.tasks.length;
  return (
    <>
      <section className="pruefbericht sek hell" aria-labelledby="aufgaben-titel">
        <div className="w">
          <div className="kopf">
            <h2 id="aufgaben-titel">{n ? (n === 1 ? "Das würden wir zuerst angehen" : `Diese ${n === 3 ? "drei" : "zwei"} Punkte würden wir zuerst angehen`) : "Keine offenen Punkte bei den prüfbaren Kriterien"}</h2>
            <p className="leise">{n ? "Sortiert nach möglicher Auswirkung. Der Aufwand ist eine Schätzung für eine einzelne Seite." : "Auf dieser einen Seite haben wir bei den automatisch prüfbaren Kriterien nichts gefunden. Ob Inhalt und Angebot überzeugen, zeigt erst eine Prüfung durch einen Menschen."}</p>
          </div>
          {n > 0 && <ol className="aufgaben">{report.tasks.map((t) => <Task key={t.id} t={t} />)}</ol>}
          <ReportActions report={report} />
        </div>
      </section>
      <section className="pruefbericht sek papier" aria-labelledby="alle-titel">
        <div className="w">
          <div className="kopf"><h2 id="alle-titel">Alle Kriterien im Einzelnen</h2><p className="leise">„Nicht anwendbar“ und „Nicht erkennbar“ zählen nicht in das Ergebnis. Regelstand {report.version}. <Link href="/seo-check/methodik/">So prüfen wir</Link></p></div>
          <div className="stapel">
            {groups.map((g) => (
              <div key={g}>
                <h3 style={{ marginBlock: "2rem .8rem" }}>{g}</h3>
                <ul className="regeln">
                  {report.findings.filter((f) => f.group === g).map((f) => (
                    <li key={f.id}><StatusBadge s={f.status} /><div><strong>{f.title}</strong><p className="leise">{f.befund} {f.beleg && <span className="beleg">{f.beleg}</span>}</p></div></li>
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
