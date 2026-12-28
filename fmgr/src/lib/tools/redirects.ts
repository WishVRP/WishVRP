export type Row = { from: string; to: string };
export type Issue = { row: number; text: string; level: "fehler" | "hinweis" };
const path = (s: string): { p: string; host: string; q: boolean } | null => { const t = s.trim(); if (!t || /[\s"'<>\\{}$;]/.test(t)) return null; try { const u = /^https?:\/\//i.test(t) ? new URL(t) : t.startsWith("/") && !t.startsWith("//") ? new URL(t, "https://x.invalid") : null; return u ? { p: decodeSafe(u.pathname), host: u.hostname === "x.invalid" ? "" : u.hostname, q: !!u.search } : null; } catch { return null; } };
const decodeSafe = (s: string) => { try { const d = decodeURI(s); return /[\s"'<>\\{}$;]/.test(d) ? s : d; } catch { return s; } };
const norm = (p: string) => (p.length > 1 ? p.replace(/\/$/, "") : p);

/** Liest „alt;neu“, „alt,neu“, Tabulator oder „alt -> neu“ je Zeile. */
export function parseRows(text: string): Row[] {
  return text.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith("#") && !/^(alt|alte adresse|quelle|from)\s*[;,\t]/i.test(l)).slice(0, 2000).map((l) => { const m = l.split(/\s*(?:;|\t|->|→|,)\s*/); return { from: (m[0] ?? "").replace(/^"|"$/g, ""), to: (m[1] ?? "").replace(/^"|"$/g, "") }; });
}
export function analyse(rows: Row[]): { issues: Issue[]; clean: { from: string; to: string }[] } {
  const issues: Issue[] = [], map = new Map<string, { to: string; row: number; key: string | null }>(), clean: { from: string; to: string }[] = [];
  const hosts = new Set(rows.map((r) => path(r.from)?.host).filter(Boolean) as string[]);
  rows.forEach((r, i) => {
    const n = i + 1, a = path(r.from), b = path(r.to);
    if (!a) return issues.push({ row: n, level: "fehler", text: "Alte Adresse ist leer oder ungültig. Beispiel: /alte-seite/" });
    if (!b) return issues.push({ row: n, level: "fehler", text: "Neue Adresse fehlt oder ist ungültig." });
    if (a.q) issues.push({ row: n, level: "hinweis", text: "Parameter hinter dem Fragezeichen berücksichtigen die erzeugten Regeln nicht." });
    const k = norm(a.p), same = !b.host || hosts.has(b.host) || b.host === a.host, target = same ? norm(b.p) : null;
    if (map.has(k)) return issues.push({ row: n, level: "fehler", text: `${k} steht schon in Zeile ${map.get(k)!.row}. Eine alte Adresse braucht genau ein Ziel.` });
    if (target === k) return issues.push({ row: n, level: "fehler", text: "Alt und neu sind gleich. Diese Weiterleitung würde im Kreis laufen." });
    if (b.p === "/" && k !== "/") issues.push({ row: n, level: "hinweis", text: "Ziel ist die Startseite. Gibt es eine inhaltlich passende Seite? Sonst ist eine ehrliche 404 oft besser." });
    map.set(k, { to: r.to.trim(), row: n, key: target }); clean.push({ from: a.p, to: b.host ? r.to.trim() : b.p });
  });
  for (const [k, v] of map) {
    let cur = v.key; const seen = new Set([k]); let hops = 0;
    while (cur !== null && map.has(cur)) { if (seen.has(cur)) { issues.push({ row: v.row, level: "fehler", text: `Schleife: ${[...seen, cur].join(" → ")}` }); hops = -1; break; } seen.add(cur); cur = map.get(cur)!.key; hops++; }
    if (hops > 0) issues.push({ row: v.row, level: "hinweis", text: `Kette: Leiten Sie direkt auf ${map.get([...seen].at(-1)!)!.to} weiter.` });
  }
  return { issues: issues.sort((x, y) => x.row - y.row), clean };
}
const re = (s: string) => encodeURI(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
export const toCsv = (r: Row[]) => "alte_adresse;neue_adresse;status\r\n" + r.map((x) => [x.from, x.to, "301"].map((c) => (/^[=+\-@\t]/.test(c) ? `'${c}` : c)).join(";")).join("\r\n") + "\r\n";
export const toApache = (r: Row[]) => r.map((x) => `RedirectMatch 301 "^${re(decodeOk(norm(x.from)))}/?$" "${x.to}"`).join("\n");
export const toNginx = (r: Row[]) => r.map((x) => `location ~ "^${decodeOk(norm(x.from)).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/?$" { return 301 ${encodeURI(x.to)}; }`).join("\n");
const decodeOk = (s: string) => (s === "/" ? "" : s);
