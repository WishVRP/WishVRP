"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import { berichtSenden } from "@/app/seo-check/actions";
import { offene, problem } from "@/lib/check/massnahmen";
import type { Report } from "@/lib/check/types";
import { Icon2 } from "@/components/ui/icons2";

export const HANDOVER = "fmgr-befund";
export type Uebergabe = { url: string; punkte: string[]; seiten: number | null; id?: string; zeit: string; leistung: string };

/** Übergabe nur nach einem Klick, nur im eigenen Browser, ohne Parameter der Adresse. */
export function UebernahmeKnopf({ report, leistung, children, zweit }: { report: Report; leistung: "seo" | "individuell" | "unsicher"; children: React.ReactNode; zweit?: boolean }) {
  const router = useRouter();
  return <button type="button" className={`knopf${zweit ? " zweit" : ""}`} onClick={() => {
    const g = report.website?.groesse;
    const u: Uebergabe = { url: report.meta.mode === "url" ? report.meta.shownUrl : "", punkte: offene(report).map(problem), seiten: g?.basis === "sitemap" ? g.zahl : null, id: report.id, zeit: report.checkedAt, leistung };
    try { sessionStorage.setItem(HANDOVER, JSON.stringify(u)); } catch { /* ohne Speicher startet das Formular leer */ }
    router.push("/projektanfrage/");
  }}>{children}</button>;
}

/** Lädt den PDF-Bericht. Ohne Unterschrift (HTML-Datei, Demo) bleibt die Druckansicht. */
export function PdfKnopf({ report, zweit }: { report: Report; zweit?: boolean }) {
  const [s, setS] = useState<"" | "laeuft" | "fertig">(""), [fehler, setFehler] = useState("");
  const laden = async () => {
    if (!report.siegel) return window.print();
    setS("laeuft"); setFehler("");
    try {
      const r = await fetch("/api/bericht/", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(report) });
      if (!r.ok) { setFehler((await r.text()).slice(0, 200)); return setS(""); }
      const a = document.createElement("a"), url = URL.createObjectURL(await r.blob());
      a.href = url; a.download = /filename="([^"]+)"/.exec(r.headers.get("content-disposition") ?? "")?.[1] ?? "website-check.pdf";
      a.click(); window.setTimeout(() => URL.revokeObjectURL(url), 10_000); setS("fertig");
    } catch { setFehler("Keine Verbindung. Bitte versuchen Sie es noch einmal."); setS(""); }
  };
  return <><button type="button" className={`knopf${zweit ? " zweit" : ""}`} disabled={s === "laeuft"} onClick={() => void laden()}><Icon2 name="pdf" />{s === "laeuft" ? "Bericht wird erstellt …" : report.siegel ? "Kostenlosen Bericht herunterladen" : "Bericht drucken oder als PDF sichern"}</button><span role="status" className={s === "fertig" ? "klein" : "vh"}>{s === "fertig" ? "PDF gespeichert." : ""}</span>{fehler && <span className="feld-fehler" role="alert">{fehler}</span>}</>;
}

export function BerichtMail({ report }: { report: Report }) {
  const [st, action, pending] = useActionState(berichtSenden, {});
  if (!report.siegel) return null;
  if (st.ok) return <p className="hinweis" role="status">{st.ok}</p>;
  return (
    <details className="bericht-mail keindruck">
      <summary>Bericht per E-Mail erhalten (freiwillig)</summary>
      <form action={action} className="stapel" noValidate>
        <input type="hidden" name="bericht" value={JSON.stringify(report)} />
        <div className="vh" aria-hidden="true"><label>Bitte leer lassen<input name="website_bestaetigen" tabIndex={-1} autoComplete="off" /></label></div>
        <div className="feld"><label htmlFor="bericht-email">E-Mail-Adresse</label><input className="eingabe" id="bericht-email" name="email" type="email" autoComplete="email" defaultValue={st.email} aria-invalid={!!st.error} aria-describedby={st.error ? "bericht-fehler" : undefined} /></div>
        {st.error && <p className="feld-fehler" id="bericht-fehler" role="alert">{st.error}</p>}
        <div className="wahl"><label><input type="checkbox" name="hinweise" value="ja" /><span>Freiwillig: Ich möchte gelegentlich praktische Hinweise von FMGR zu Websites, SEO und GEO per E-Mail erhalten. Jederzeit widerrufbar. Den Bericht bekommen Sie auch ohne dieses Häkchen.</span></label></div>
        <button className="knopf zweit" disabled={pending}>{pending ? "Wird gesendet …" : "Bericht senden"}</button>
        <p className="leise klein">Wir nutzen die Adresse für diesen Bericht. Mehr unter <Link href="/datenschutz/">Datenschutz</Link>.</p>
      </form>
    </details>
  );
}
