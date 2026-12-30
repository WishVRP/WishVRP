import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";
import { branchenSeiten } from "../config/branchen-seiten";

/** Inhalte liegen als geprüfte MDX-Dateien im Repository. Kein Editor führt fremden Code aus. */
const schema = z.object({
  title: z.string().min(10).max(75), description: z.string().min(90).max(175), h1: z.string().min(5), kurz: z.string().min(40),
  art: z.enum(["Anleitung", "Grundlagen", "Kaufberatung", "Themenseite", "Branche"]), thema: z.enum(["SEO", "Technik", "KI-Suche", "Lokale Suche", "Kosten und Auswahl", "Messen", "Branchen"]),
  status: z.enum(["entwurf", "pruefung", "freigegeben"]), stand: z.string().regex(/^\d{4}-\d\d-\d\d$/), pruefen_bis: z.string().regex(/^\d{4}-\d\d-\d\d$/),
  begriff: z.string(), absicht: z.enum(["lernen", "kaufen", "vergleichen", "direkt testen"]), fragen: z.array(z.string()).default([]), probe: z.string(), minuten: z.number().optional(),
  naechste: z.array(z.string()).min(2), cta: z.enum(["check", "seo", "website", "onepager", "support"]),
  /** Erstes Erscheinen. Fehlt die Angabe, gilt der Stand. */
  veroeffentlicht: z.string().regex(/^\d{4}-\d\d-\d\d$/).optional(),
  quellen: z.array(z.object({ titel: z.string(), url: z.url(), abruf: z.string() })).default([]),
  weg: z.array(z.object({ frage: z.string(), text: z.string() })).optional(),
});
export const artikelSchema = schema;
export type Doc = z.infer<typeof schema> & { /** Im internen Bereich geschrieben: reines Markdown ohne Komponenten */ intern?: boolean; slug: string; bereich: "wissen" | "branchen"; path: string; body: string; words: number };
const root = path.join(process.cwd(), "content");
let cache: Doc[] | null = null;

export function allDocs(): Doc[] {
  if (cache && process.env.NODE_ENV === "production") return cache;
  const out: Doc[] = [];
  for (const bereich of ["wissen", "branchen"] as const) {
    const dir = path.join(root, bereich);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter((x) => x.endsWith(".mdx")).sort()) {
      const { data, content } = matter(fs.readFileSync(path.join(dir, f), "utf8"));
      for (const k of ["stand", "pruefen_bis", "veroeffentlicht"]) if (data[k] instanceof Date) data[k] = (data[k] as Date).toISOString().slice(0, 10);
      for (const s of (data.quellen as { abruf: unknown }[] | undefined) ?? []) if (s.abruf instanceof Date) s.abruf = s.abruf.toISOString().slice(0, 10);
      const r = schema.safeParse(data);
      if (!r.success) throw new Error(`content/${bereich}/${f}: ${r.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ")}`);
      const slug = f.replace(/\.mdx$/, "");
      out.push({ ...r.data, slug, bereich, path: `/${bereich}/${slug}/`, body: content, words: content.split(/\s+/).length });
    }
  }
  return (cache = out);
}
export const published = () => allDocs().filter((d) => d.status === "freigegeben");
export const findDoc = (bereich: Doc["bereich"], slug: string) => allDocs().find((d) => d.bereich === bereich && d.slug === slug);
export const headingId = (t: string) => t.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const toc = (d: Doc) => [...d.body.matchAll(/^## (.+)$/gm)].map((m) => ({ id: headingId(m[1]), text: m[1] }));
export const deDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("de-DE", { dateStyle: "long" });

export type Warning = { path: string; text: string };
/** Hinweise für die Redaktion. Veröffentlicht nichts, ändert nichts. */
export function editorialWarnings(docs = allDocs(), today = new Date().toISOString().slice(0, 10), known: string[] = []): Warning[] {
  const w: Warning[] = [];
  const live = docs.filter((d) => d.status === "freigegeben"), paths = new Set([...known, ...branchenSeiten.filter((b) => b.status === "freigegeben").map((b) => `/branchen/${b.slug}/`), ...live.map((d) => d.path)]);
  const inbound = new Map<string, number>();
  for (const d of live) {
    const links = [...d.body.matchAll(/\]\((\/[^)#?\s]*)/g)].map((m) => m[1]).concat(d.naechste);
    for (const l of new Set(links)) { inbound.set(l, (inbound.get(l) ?? 0) + 1); if (!paths.has(l)) w.push({ path: d.path, text: `Link führt ins Leere: ${l}` }); }
    if (d.pruefen_bis < today) w.push({ path: d.path, text: `Prüfung überfällig seit ${d.pruefen_bis}` });
    for (const s of d.quellen) if (Date.parse(today) - Date.parse(s.abruf) > 200 * 864e5) w.push({ path: d.path, text: `Quelle älter als 200 Tage: ${s.titel}` });
  }
  for (const d of live) if (!inbound.get(d.path)) w.push({ path: d.path, text: "Kein Beitrag verlinkt hierher" });
  const seen = (key: "title" | "description" | "h1" | "begriff", label: string) => { const m = new Map<string, string>(); for (const d of docs) { const k = d[key].toLowerCase().trim(); if (m.has(k)) w.push({ path: d.path, text: `${label} wie bei ${m.get(k)}` }); else m.set(k, d.path); } };
  seen("title", "Gleicher Titel"); seen("description", "Gleiche Beschreibung"); seen("h1", "Gleiche Überschrift"); seen("begriff", "Konkurrierender Hauptbegriff");
  // Ähnlichkeit über Wortgruppen
  const shingle = (d: Doc) => { const t = d.body.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []; const s = new Set<string>(); for (let i = 0; i + 5 < t.length; i++) s.add(t.slice(i, i + 6).join(" ")); return s; };
  const sh = live.map(shingle);
  for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) { let n = 0; for (const x of sh[i]) if (sh[j].has(x)) n++; const r = n / Math.max(1, Math.min(sh[i].size, sh[j].size)); if (r > 0.12) w.push({ path: live[j].path, text: `${Math.round(r * 100)} % gleiche Wortgruppen wie ${live[i].path}` }); }
  return w;
}
