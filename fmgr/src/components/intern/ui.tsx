import type { ReactNode } from "react";
export const F = ({ l, n, type = "text", area, list, v, req, ph }: { l: string; n: string; type?: string; area?: boolean; list?: [string, string][]; v?: string | number; req?: boolean; ph?: string }) => (
  <label className="feld"><span className="label">{l}</span>
    {area ? <textarea className="eingabe" style={{ minHeight: "5rem" }} name={n} defaultValue={v} required={req} placeholder={ph} /> : list ? <select className="eingabe" name={n} defaultValue={v}>{list.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select> : <input className="eingabe" name={n} type={type} defaultValue={v} required={req} placeholder={ph} step={type === "number" ? "any" : undefined} />}
  </label>
);
export const H = ({ v, n = "id" }: { v: string; n?: string }) => <input type="hidden" name={n} value={v} />;
export function Notice({ sp }: { sp: Record<string, string | string[] | undefined> }) { return typeof sp.meldung === "string" ? <p role="status" className={`meldung${sp.art === "fehler" ? " fehler" : ""}`}>{sp.meldung.slice(0, 300)}</p> : null; }
export const Block = ({ t, children }: { t: string; children: ReactNode }) => <section className="block"><h2>{t}</h2>{children}</section>;
export const day = (d: Date | string | null) => (d ? new Date(d).toLocaleDateString("de-DE", { timeZone: "Europe/Berlin" }) : "–");
export const phases: [string, string][] = [["start", "Start und Zugänge"], ["messung", "Ausgangsmessung"], ["planung", "Planung"], ["umsetzung", "Umsetzung"], ["abnahme", "Abnahme"], ["nachbericht", "Nachbericht"], ["abgeschlossen", "Abgeschlossen"], ["betreuung", "Laufende Betreuung"]];
export const label = (k: string) => ({ neu: "Neu", in_pruefung: "In Prüfung", angebot: "Angebot", angenommen: "Angenommen", abgelehnt: "Abgelehnt", erledigt: "Erledigt", entwurf: "Entwurf", gesendet: "Gesendet", storniert: "Storniert", offen: "Offen", freigegeben: "Freigegeben", korrektur: "Korrektur gewünscht", bezahlt: "Bezahlt", regulaer: "regulär", einfuehrung: "Einführung", individuell: "individuell" })[k] ?? k;
