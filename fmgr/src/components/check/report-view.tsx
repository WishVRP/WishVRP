import Link from "next/link";
import { StatusIcon } from "@/components/ui/icons";
import { statusText } from "@/lib/check/messages";
import type { Finding, Report, Status } from "@/lib/check/types";
import { nachPrio, prioritaet, prioText, problem, stufe, stufeText, uebernahme, urteil, verbesserungen, weg } from "@/lib/check/massnahmen";
import { BerichtMail, PdfKnopf, UebernahmeKnopf } from "./report-actions";

const datum = (iso: string) => new Intl.DateTimeFormat("de-DE", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Berlin" }).format(new Date(iso));
export const StatusBadge = ({ s }: { s: Status }) => <span className="status" data-s={s}><StatusIcon s={s} />{statusText[s]}</span>;

const nurOffen = (r: Report) => r.findings.filter((f) => f.status === "offen");
const Ring = ({ w, gross }: { w: number | null; gross?: boolean }) => (
  <svg viewBox="0 0 100 100" className={`wert-ring${gross ? " gross-ring" : ""}`} data-st={stufe(w)} aria-hidden="true">
    <circle cx="50" cy="50" r="43" pathLength={100} />{w !== null && <circle className="b" cx="50" cy="50" r="43" pathLength={100} strokeDasharray={`${w} 100`} />}
    <text x="50" y="51" textAnchor="middle" dominantBaseline="central">{w ?? "–"}</text>
  </svg>
);

export function ReportSummary({ report: r, headingId, as: H = "h2" }: { report: Report; headingId?: string; as?: "h1" | "h2" }) {
  const none = r.checkable === 0, o = nurOffen(r), krit = o.filter((f) => prioritaet(f) === "hoch").length;
  return (
    <div className="ergebnis-kopf stapel">
      <H id={headingId} tabIndex={-1}>{none ? "Diese Seite ließ sich nicht bewerten" : r.gesamt === null ? `${r.fulfilled} von ${r.checkable} prüfbaren Kriterien erfüllt` : <>{r.gesamt} <span className="von">von 100</span></>}</H>
      {!none && <p className="vor">{urteil(r)}</p>}
      {!none && <dl className="zahlen-reihe"><div><dt>erfolgreiche Prüfungen</dt><dd>{r.fulfilled}</dd></div><div data-p={krit ? "hoch" : undefined}><dt>{krit === 1 ? "kritisches Problem" : "kritische Probleme"}</dt><dd>{krit}</dd></div><div><dt>{o.length - krit === 1 ? "weitere Verbesserung" : "weitere Verbesserungen"}</dt><dd>{o.length - krit}</dd></div></dl>}
      <p className="kennzahl klein"><span>Geprüft: <b>{r.meta.mode === "datei" ? "Ihre HTML-Datei" : r.meta.shownUrl}</b></span><span>{datum(r.checkedAt)}</span>{r.id && <span>Analyse-ID: <b>{r.id}</b></span>}{r.website && <span><b>{r.website.seiten.length}</b> {r.website.seiten.length === 1 ? "Seite" : "Seiten"} und <b>{r.website.links.geprueft}</b> interne Links abgerufen</span>}</p>
      {r.meta.truncated && <p className="hinweis klein">Die Seite ist sehr umfangreich. Wir haben nur den Anfang ausgewertet, das Ergebnis ist daher unvollständig.</p>}
    </div>
  );
}

export type CheckPreise = { seo: string; seoSeiten: number; ab: string };
/** Nur bei erkennbarem Bedarf. Ist wenig offen, sagen wir das. */
function Angebot({ r, p }: { r: Report; p: CheckPreise }) {
  if (r.gesamt === null || r.meta.mode === "demo") return null;
  const n = nurOffen(r).length, g = r.website?.groesse, w = weg(r, p.seoSeiten);
  return (
    <section className="sek dunkel" aria-labelledby="empf"><div className="w seo-nach">
      <div className="stapel">
        <h2 id="empf">{n ? `Wir haben ${verbesserungen(n)} gefunden.` : "Wir haben nichts Offenes gefunden."}</h2>
        {w === "keiner" ? <p className="vor">Eine Optimierung brauchen Sie wahrscheinlich nicht. {n > 0 && "Es sind nur kleinere Punkte offen. Die Hinweise oben können Sie meist selbst umsetzen."}</p>
          : <p className="vor">Sie möchten sich nicht selbst um die technische Umsetzung kümmern? Wir übernehmen das für Sie.</p>}
        {g && <p className="leise klein">{g.basis === "sitemap" ? `Ihre Sitemap nennt ${g.sicher ? "" : "mindestens "}${g.zahl} ${g.zahl === 1 ? "Inhaltsseite" : "Inhaltsseiten"}.` : `Wir haben mindestens ${g.zahl} ${g.zahl === 1 ? "Inhaltsseite" : "Inhaltsseiten"} gefunden. Ohne auswertbare Sitemap ist das nur eine Untergrenze.`} Archive, Dateien, Adressen mit Parametern und Rechtstexte zählen nicht mit. Die endgültige Zahl prüfen wir vor dem Angebot.</p>}
      </div>
      <div className="karte-angebot stapel">
        {w === "keiner" ? <><h3>Mehr Sichtbarkeit gewünscht?</h3><p>Dann helfen eher neue Inhalte als Technik. Wie das geht, erklären unsere Beiträge.</p><p className="reihe"><Link className="knopf" href="/wissen/">Anleitungen ansehen</Link><PdfKnopf report={r} zweit /></p></>
          : w === "gross" ? <><h3>Individuelles Angebot</h3><p>Mit mehr als {p.seoSeiten} Inhaltsseiten passt Ihre Website nicht in den Festpreis. Wir rechnen den Umfang aus und nennen Ihnen vorab einen festen Betrag.</p><p className="reihe"><UebernahmeKnopf report={r} leistung="individuell">Individuelles Angebot erhalten</UebernahmeKnopf><PdfKnopf report={r} zweit /></p></>
          : <><h3>SEO &amp; GEO Komplettoptimierung</h3><p className="preis"><strong>{p.seo}</strong> <span className="einmalig">einmalig</span></p>
            <ul className="haken"><li>Optimierung der vereinbarten Website, bis zu {p.seoSeiten} bestehende Seiten</li><li>Keine verpflichtende monatliche Betreuung</li><li>Persönlicher Ansprechpartner</li><li>Abschlussdokumentation</li></ul>
            {w === "neu" && <p className="hinweis klein">Ihrer Seite fehlt die Grundlage für Smartphones. In alten Systemen lässt sie sich oft nur schwer nachrüsten. Dann ist eine <Link href="/website-relaunch/">neue Website ab {p.ab}</Link> die bessere Lösung. Wir sagen Ihnen das vor dem Auftrag.</p>}
            <p className="reihe"><UebernahmeKnopf report={r} leistung="seo">Meine Website optimieren lassen</UebernahmeKnopf><PdfKnopf report={r} zweit /></p>
            <p className="klein leise">Adresse, Analyse-ID und die gefundenen Punkte stehen dann schon im Formular. Sie sehen alles vor dem Absenden.</p></>}
      </div>
    </div></section>
  );
}

export function ReportDetails({ report: r, preise }: { report: Report; preise: CheckPreise }) {
  const erfolge = r.findings.filter((f) => f.status === "erfuellt").sort((a, b) => b.gewicht - a.gewicht);
  const groups = [...new Set(r.findings.map((f) => f.group))], prio = nachPrio(r), demo = r.meta.mode === "demo";
  let nr = 0;
  return (
    <>
      {r.checkable > 0 && <section className="pruefbericht sek papier bereich-sek" aria-labelledby="bereiche"><div className="w">
        <h2 id="bereiche" className="vh">Die fünf Bereiche</h2>
        <ul className="wert-karten">{r.teilwerte.map((t) => <li key={t.key} data-st={stufe(t.wert)}><Ring w={t.wert} /><div><h3>{t.name}</h3><p>{t.wert === null ? "nicht geprüft" : <><b>{stufeText[stufe(t.wert)]}</b>, {t.erfuellt} von {t.pruefbar} erfüllt</>}</p>{t.key === "ki" && <p className="klein leise">Eigener FMGR-Prüfwert</p>}</div></li>)}</ul>
      </div></section>}
      <section className="pruefbericht sek hell" aria-labelledby="aufgaben-titel">
        <div className="w">
          <div className="kopf">
            <h2 id="aufgaben-titel">{prio.length ? "Das sollten Sie angehen" : "Keine offenen Punkte bei den prüfbaren Kriterien"}</h2>
            <p className="leise">{prio.length ? "Oben steht, was vermutlich am meisten bewirkt. Der Aufwand ist eine Schätzung für eine einzelne Seite." : "Bei den automatisch prüfbaren Kriterien haben wir nichts gefunden. Ob Inhalt und Angebot überzeugen, zeigt erst eine Prüfung durch einen Menschen."}</p>
          </div>
          {prio.map(({ p, liste }) => (
            <div key={p} className="prio" data-p={p}>
              <h3><span className="prio-marke">{prioText[p]}</span> {liste.length === 1 ? "1 Punkt" : `${liste.length} Punkte`}</h3>
              <div className="befunde">{liste.map((f) => { nr++; return <Befund key={f.id} f={f} auf={nr <= 2} />; })}</div>
            </div>
          ))}
          {erfolge.length > 0 && <div className="erfolge"><h3>Das läuft schon gut</h3><ul className="liste">{erfolge.slice(0, 8).map((f) => <li key={f.id}>{f.title}</li>)}</ul></div>}
          <div className="stapel keindruck" style={{ marginTop: "2.5rem" }}>
            {demo ? <p className="reihe"><Link className="knopf" href="/seo-check/">Eigene Seite prüfen</Link><PdfKnopf report={r} zweit /></p> : r.gesamt === null ? <p className="reihe"><UebernahmeKnopf report={r} leistung="unsicher">Persönlich prüfen lassen</UebernahmeKnopf><PdfKnopf report={r} zweit /></p> : null}
            <BerichtMail report={r} />
            {!demo && <p className="leise klein">Wir speichern den Bericht nicht. Er verschwindet, sobald Sie diese Seite schließen.</p>}
          </div>
        </div>
      </section>
      <Angebot r={r} p={preise} />
      <section className="pruefbericht sek papier" aria-labelledby="alle-titel">
        <div className="w">
          <div className="kopf"><h2 id="alle-titel">Alle Kriterien im Einzelnen</h2><p className="leise">„Nicht anwendbar“ und „Nicht erkennbar“ zählen nicht in das Ergebnis. Regelstand {r.version}. <Link href="/seo-check/methodik/">So prüfen wir</Link></p></div>
          <div className="alle-kriterien">
            {groups.map((g) => { const l = r.findings.filter((f) => f.group === g), z = l.filter((f) => f.status === "offen").length; return (
              <details key={g}>
                <summary><span>{g}</span><span className="leise klein">{l.filter((f) => f.status === "erfuellt").length} erfüllt{z > 0 && `, ${z} offen`}</span></summary>
                <ul className="regeln">
                  {l.map((f) => (
                    <li key={f.id}><StatusBadge s={f.status} /><div><strong>{f.title}</strong><p className="leise">{f.befund} {f.beleg && <span className="beleg">{f.beleg}</span>}</p></div></li>
                  ))}
                </ul>
              </details>
            ); })}
          </div>
          {r.speed && <Speed s={r.speed} />}
          <div style={{ marginTop: "3.5rem" }} className="stapel">
            <h3>Diese Fragen kann keine Kurzprüfung beantworten</h3>
            <ul className="regeln">{r.manual.map((m) => <li key={m.frage}><StatusBadge s="manuell" /><div><strong>{m.frage}</strong><p className="leise">{m.weg}</p></div></li>)}</ul>
          </div>
        </div>
      </section>
    </>
  );
}

function Befund({ f, auf }: { f: Finding; auf: boolean }) {
  return (
    <details open={auf} className="befund">
      <summary><strong>{problem(f)}</strong><span className="leise">{f.befund}</span></summary>
      <dl>
        <div><dt>Was wurde festgestellt?</dt><dd>{f.befund} {f.beleg && <span className="beleg">{f.beleg}</span>}</dd></div>
        <div><dt>Warum ist das wichtig?</dt><dd>{f.auswirkung}</dd></div>
        <div><dt>Was sollte sich ändern?</dt><dd>{f.massnahme} {f.aufwand && <span className="leise">Aufwand: {f.aufwand}</span>}</dd></div>
        <div><dt>Übernimmt FMGR das?</dt><dd>{uebernahme(f.id)}</dd></div>
      </dl>
    </details>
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
