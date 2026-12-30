"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState } from "react";
import { berichtSenden } from "@/app/seo-check/actions";
import type { Report } from "@/lib/check/types";

export const HANDOVER = "fmgr-befund";

export function ReportActions({ report }: { report: Report }) {
  const router = useRouter();
  const demo = report.meta.mode === "demo";
  const [st, action, pending] = useActionState(berichtSenden, {});
  // Übergabe nur nach diesem Klick, nur im eigenen Browser, ohne Parameter der Adresse.
  const handover = () => {
    try { sessionStorage.setItem(HANDOVER, JSON.stringify({ url: report.meta.mode === "url" ? report.meta.shownUrl : "", punkte: report.tasks.map((t) => t.title), seiten: report.website?.groesse?.basis === "sitemap" ? report.website.groesse.zahl : null, stand: report.checkedAt.slice(0, 10) })); } catch { /* ohne Speicher startet das Formular leer */ }
    router.push("/projektanfrage/");
  };
  return (
    <div className="stapel keindruck" style={{ marginTop: "2.5rem" }}>
      <div className="reihe">
        {demo ? <Link className="knopf" href="/seo-check/">Eigene Seite prüfen</Link> : <button type="button" className="knopf" onClick={handover}>Unverbindliches Angebot erhalten</button>}
        <button type="button" className="knopf zweit" onClick={() => window.print()}>Bericht drucken oder als PDF sichern</button>
      </div>
      {!demo && <p className="leise klein">Beim Klick auf „Anfragen“ übernehmen wir die Adresse und diese Punkte in das Formular. Sie sehen alles vor dem Absenden. Den Bericht selbst speichern wir nicht. Er verschwindet, sobald Sie die Seite schließen.</p>}
      {report.siegel && (st.ok ? <p className="hinweis" role="status">{st.ok}</p> : (
        <details className="bericht-mail">
          <summary>Bericht zusätzlich per E-Mail erhalten</summary>
          <form action={action} className="stapel" noValidate>
            <input type="hidden" name="siegel" value={report.siegel} />
            <div className="vh" aria-hidden="true"><label>Bitte leer lassen<input name="website_bestaetigen" tabIndex={-1} autoComplete="off" /></label></div>
            <div className="feld"><label htmlFor="bericht-email">E-Mail-Adresse</label><input className="eingabe" id="bericht-email" name="email" type="email" autoComplete="email" defaultValue={st.email} aria-invalid={!!st.error} aria-describedby={st.error ? "bericht-fehler" : undefined} /></div>
            {st.error && <p className="feld-fehler" id="bericht-fehler" role="alert">{st.error}</p>}
            <div className="wahl"><label><input type="checkbox" name="hinweise" value="ja" /><span>Freiwillig: Ich möchte gelegentlich praktische Hinweise von FMGR zu Websites, SEO und GEO per E-Mail erhalten. Jederzeit widerrufbar. Den Bericht bekommen Sie auch ohne dieses Häkchen.</span></label></div>
            <button className="knopf zweit" disabled={pending}>{pending ? "Wird gesendet …" : "Bericht senden"}</button>
            <p className="leise klein">Wir nutzen die Adresse für diesen Bericht. Mehr unter <Link href="/datenschutz/">Datenschutz</Link>.</p>
          </form>
        </details>
      ))}
    </div>
  );
}
