/** Einordnung der Befunde: Priorität und ob FMGR die Aufgabe übernimmt. Reine Funktionen für Bericht, PDF und E-Mail. */
import type { Finding, Report } from "./types";
export type Prio = "hoch" | "mittel" | "niedrig";
export const prioText: Record<Prio, string> = { hoch: "Kritisch", mittel: "Wichtig", niedrig: "Verbesserung" };
/** Folgt dem offen dokumentierten Gewicht der Kriterien (Methodikseite). */
export const prioritaet = (f: Pick<Finding, "gewicht">): Prio => (f.gewicht >= 8 ? "hoch" : f.gewicht >= 5 ? "mittel" : "niedrig");
export const offene = (r: Report) => r.findings.filter((f) => f.status === "offen").sort((a, b) => b.gewicht - a.gewicht);
export const nachPrio = (r: Report) => { const o = offene(r); return (["hoch", "mittel", "niedrig"] as const).map((p) => ({ p, liste: o.filter((f) => prioritaet(f) === p) })).filter((x) => x.liste.length); };

const teil: Record<string, string> = {
  https: "Ja, wenn Ihr Hosting ein Zertifikat anbietet. Das prüfen wir vorher.",
  antwortzeit: "Teilweise. Einstellungen und Zwischenspeicher prüfen wir. Ist der Server selbst zu langsam, hilft nur ein anderer Tarif.",
  ladezeit: "Teilweise. Wir verbessern, was Ihr System zulässt, zum Beispiel Bilder und Skripte.",
  blockierend: "Teilweise. Es kommt darauf an, welche Skripte Ihr System und Ihre Erweiterungen brauchen.",
  viewport: "Meist nur eingeschränkt. Fehlt die Grundlage für Smartphones, ist eine neue Website oft die bessere Lösung.",
  anbieter: "Die Verlinkung ja. Die Texte für Impressum und Datenschutz kommen von Ihnen.",
  text: "Ja, bestehende Texte überarbeiten wir. Umfangreiche neue Inhalte bieten wir einzeln an.",
};
/** Antwort auf „Kann FMGR das übernehmen?“ */
export const uebernahme = (id: string) => teil[id] ?? "Ja, das gehört zur SEO & GEO Komplettoptimierung.";

export type Weg = "keiner" | "gross" | "neu" | "seo" | "ungewiss";
/** Welches Angebot passt? Ist wenig offen, empfehlen wir nichts. */
export function weg(r: Report, seoSeiten: number): Weg {
  if (r.gesamt === null) return "ungewiss";
  const o = offene(r), g = r.website?.groesse;
  if (o.reduce((a, f) => a + f.gewicht, 0) < 12) return "keiner";
  if (g && g.basis === "sitemap" && g.zahl > seoSeiten) return "gross";
  return o.some((f) => f.id === "viewport") ? "neu" : "seo";
}
export const verbesserungen = (n: number) => (n === 1 ? "1 mögliche Verbesserung" : `${n} mögliche Verbesserungen`);
export function urteil(r: Report) {
  const n = offene(r).length, w = r.gesamt ?? 0;
  return n === 0 ? "Bei den prüfbaren Kriterien haben wir nichts Offenes gefunden." : w >= 85 ? "Gute Grundlage. Wenige Punkte sind noch offen." : w >= 60 ? "Die Grundlage steht. Einige Punkte kosten Sie vermutlich Sichtbarkeit." : "Hier gibt es an mehreren Stellen deutlich zu tun.";
}
export const stufe = (w: number | null) => (w === null ? "leer" : w >= 80 ? "gut" : w >= 50 ? "mittel" : "schwach");
export const stufeText = { leer: "nicht geprüft", gut: "gut", mittel: "ausbaufähig", schwach: "schwach" } as const;

/** Die Kriterien heißen nach dem Soll („Sprache ist angegeben“). Als Problem gezeigt brauchen sie einen Namen, der den Mangel nennt. */
const mangel: Record<string, string> = {
  https: "Die Verbindung ist nicht verschlüsselt", titel: "Seitentitel fehlt oder ist doppelt", "titel-aussage": "Seitentitel sagt nicht, was Sie anbieten", beschreibung: "Beschreibung für Suchergebnisse fehlt oder ist doppelt",
  sprache: "Sprachangabe fehlt", h1: "Hauptüberschrift fehlt", struktur: "Überschriften springen in der Reihenfolge", text: "Zu wenig lesbarer Text", noindex: "Seite ist für Suchmaschinen gesperrt", "noindex-header": "Server sperrt die Seite für Suchmaschinen",
  robots: "robots.txt sperrt Google aus", canonical: "Angabe zur bevorzugten Adresse ist fehlerhaft", links: "Keine Links zu weiteren Seiten", linktexte: "Links sagen nicht, wohin sie führen", alt: "Bildern fehlen Beschreibungen",
  viewport: "Nicht für Smartphones vorbereitet", jsonld: "Strukturierte Daten enthalten Fehler", anbieter: "Impressum oder Kontakt nicht gefunden", sitemap: "Sitemap fehlt", "defekte-links": "Interne Links führen ins Leere", "titel-eindeutig": "Mehrere Seiten tragen denselben Titel",
  "seiten-angaben": "Auf weiteren Seiten fehlen Titel, Beschreibung oder Überschrift", antwortzeit: "Server antwortet langsam", blockierend: "Skripte bremsen den Seitenaufbau", bildformate: "Bilder in veralteten Formaten", zoom: "Vergrößern auf dem Smartphone gesperrt",
  "ki-bots": "KI-Suchen sind ausgesperrt", firma: "Unternehmensangaben nicht maschinenlesbar", ladezeit: "Hauptinhalt erscheint spät",
};
export const problem = (f: Pick<Finding, "id" | "title">) => mangel[f.id] ?? f.title;
