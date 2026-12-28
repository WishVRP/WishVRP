export type LdResult = { ok: false; line: number | null; column: number | null; message: string; excerpt?: string } | { ok: true; types: string[]; notes: string[]; formatted: string };
const need: Record<string, string[]> = { Organization: ["name"], LocalBusiness: ["name", "address"], Article: ["headline"], BlogPosting: ["headline"], NewsArticle: ["headline"], Product: ["name"], Event: ["name", "startDate", "location"], BreadcrumbList: ["itemListElement"], FAQPage: ["mainEntity"], Service: ["name"], WebSite: ["name", "url"], Person: ["name"], Offer: ["price", "priceCurrency"], PostalAddress: ["addressLocality"] };
/** Prüft Syntax und einige Grundangaben. Läuft vollständig im Browser. */
export function checkJsonLd(input: string): LdResult {
  let src = input.trim();
  const m = /<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/i.exec(src);
  if (m) src = m[1].trim();
  if (!src) return { ok: false, line: null, column: null, message: "Bitte fügen Sie JSON-LD ein." };
  let data: unknown;
  try { data = JSON.parse(src); } catch (e) {
    const pos = locate(src, String((e as Error).message));
    const before = pos === null ? null : src.slice(0, pos).split("\n");
    const line = before ? before.length : null, text = line ? src.split("\n")[line - 1] : undefined;
    return { ok: false, line, column: before ? before.at(-1)!.length + 1 : null, message: explain(src, pos), excerpt: text?.trim().slice(0, 120) };
  }
  const types: string[] = [], notes: string[] = [];
  const walk = (n: unknown, depth: number) => {
    if (depth > 40 || n === null || typeof n !== "object") return;
    if (Array.isArray(n)) return n.forEach((x) => walk(x, depth + 1));
    const o = n as Record<string, unknown>, t = ([] as unknown[]).concat(o["@type"] ?? []).filter((x): x is string => typeof x === "string");
    t.forEach((x) => { types.push(x); const missing = (need[x] ?? []).filter((k) => o[k] === undefined || o[k] === ""); if (missing.length && !(Object.keys(o).length === 2 && o["@id"])) notes.push(`${x}: ${missing.join(", ")} nicht angegeben`); });
    for (const [k, v] of Object.entries(o)) { if (typeof v === "string" && /^(todo|xxx|lorem|platzhalter|beispiel)/i.test(v)) notes.push(`${k} sieht nach einem Platzhalter aus: „${v.slice(0, 60)}“`); walk(v, depth + 1); }
  };
  walk(data, 0);
  const roots = Array.isArray(data) ? data : [data];
  if (typeof data !== "object" || data === null) notes.push("Das ist gültiges JSON, aber kein Objekt. JSON-LD beginnt mit { oder [.");
  else { if (!roots.every((r) => r && typeof r === "object" && "@context" in r)) notes.push("@context fehlt auf der obersten Ebene. Üblich ist \"https://schema.org\"."); if (!types.length) notes.push("Kein @type gefunden. Ohne Typ wissen Suchmaschinen nicht, was beschrieben wird."); }
  return { ok: true, types: [...new Set(types)], notes: [...new Set(notes)], formatted: JSON.stringify(data, null, 2) };
}
function locate(src: string, msg: string): number | null {
  const m = /position (\d+)/.exec(msg); if (m) return Number(m[1]);
  // Browser melden die Stelle unterschiedlich: kürzesten Anfang suchen, der bereits fehlerhaft ist.
  const lc = /line (\d+) column (\d+)/.exec(msg); if (lc) return src.split("\n").slice(0, Number(lc[1]) - 1).join("\n").length + (Number(lc[1]) > 1 ? 1 : 0) + Number(lc[2]) - 1;
  return /end of/i.test(msg) ? src.length : null;
}
function explain(src: string, pos: number | null): string {
  if (pos === null) return "Das ist kein gültiges JSON.";
  if (pos >= src.length) return "Der Code endet zu früh. Wahrscheinlich fehlt eine schließende Klammer oder ein Anführungszeichen.";
  const c = src[pos], prev = src.slice(0, pos).trimEnd().at(-1);
  if (/[„“”‚‘’]/.test(c)) return `Hier steht ein typografisches Anführungszeichen (${c}). JSON braucht gerade Zeichen: "`;
  if ((c === "}" || c === "]") && prev === ",") return "Vor der schließenden Klammer steht ein Komma zu viel.";
  if (c === '"' && (prev === '"' || prev === "}" || prev === "]" || /\d/.test(prev ?? ""))) return "Vor dieser Stelle fehlt wahrscheinlich ein Komma.";
  if (c === "'") return "JSON erlaubt nur doppelte gerade Anführungszeichen.";
  if (c === "/") return "Kommentare sind in JSON nicht erlaubt.";
  if (c === "\n") return "Ein Text darf keinen Zeilenumbruch enthalten. Vielleicht fehlt ein Anführungszeichen.";
  return `Unerwartetes Zeichen: ${c}`;
}
