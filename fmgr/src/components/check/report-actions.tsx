"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Report } from "@/lib/check/types";

export const HANDOVER = "fmgr-befund";

export function ReportActions({ report }: { report: Report }) {
  const router = useRouter();
  const demo = report.meta.mode === "demo";
  // Übergabe nur nach diesem Klick, nur im eigenen Browser, ohne Parameter der Adresse.
  const handover = () => {
    try { sessionStorage.setItem(HANDOVER, JSON.stringify({ url: report.meta.mode === "url" ? report.meta.shownUrl : "", punkte: report.tasks.map((t) => t.title), stand: report.checkedAt.slice(0, 10) })); } catch { /* ohne Speicher startet das Formular leer */ }
    router.push("/projektanfrage/");
  };
  return (
    <div className="stapel keindruck" style={{ marginTop: "2.5rem" }}>
      <div className="reihe">
        {demo ? <Link className="knopf" href="/seo-check/">Eigene Seite prüfen</Link> : <button type="button" className="knopf" onClick={handover}>FMGR mit der Umsetzung anfragen</button>}
        <button type="button" className="knopf zweit" onClick={() => window.print()}>Bericht drucken oder als PDF sichern</button>
      </div>
      {!demo && <p className="leise klein">Beim Klick auf „Anfragen“ übernehmen wir die Adresse und diese Punkte in das Formular. Sie sehen alles vor dem Absenden. Den Bericht selbst speichern wir nicht. Er verschwindet, sobald Sie die Seite schließen.</p>}
    </div>
  );
}
