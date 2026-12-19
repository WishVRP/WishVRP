import "server-only";
import fs from "node:fs";
import path from "node:path";
import { cache } from "react";

/**
 * Ratgeber-Artikel aus content/ratgeber/*.md (Frontmatter + einfaches Markdown).
 * Unterstützt: ## / ### Überschriften, Absätze, Listen (-, 1., - [ ]), Tabellen, **fett**, [Links](url).
 */
export type Inline = { t: "text"; v: string } | { t: "strong"; v: string } | { t: "link"; v: string; href: string };
export type Block =
  | { type: "h2"; text: string; id: string }
  | { type: "h3"; text: string; id: string }
  | { type: "p"; inline: Inline[] }
  | { type: "ul"; items: Inline[][]; checklist: boolean }
  | { type: "ol"; items: Inline[][] }
  | { type: "table"; head: Inline[][]; rows: Inline[][][] }
  | { type: "quote"; inline: Inline[] };

export type Locale = "de" | "en";

export interface Post {
  slug: string;
  locale: Locale;
  /** Bei Übersetzungen: Slug des deutschen Originals */
  translationOf: string | null;
  title: string;
  h1: string;
  description: string;
  keywords: string[];
  date: string;
  product: string | null;
  blocks: Block[];
  faq: { q: string; a: string }[];
  readingMinutes: number;
  wordCount: number;
  excerpt: string;
}

const DIRS: Record<Locale, string> = {
  // turbopackIgnore: Inhalte werden über outputFileTracingIncludes gezielt mitgeliefert
  de: path.join(/* turbopackIgnore: true */ process.cwd(), "content", "ratgeber"),
  en: path.join(/* turbopackIgnore: true */ process.cwd(), "content", "en", "guides"),
};

/** Öffentlicher Pfad eines Artikels je Sprache */
export function postPath(p: Pick<Post, "slug" | "locale">): string {
  return p.locale === "en" ? `/en/guides/${p.slug}/` : `/ratgeber/${p.slug}/`;
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function parseInline(src: string): Inline[] {
  const out: Inline[] = [];
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    if (m.index > last) out.push({ t: "text", v: src.slice(last, m.index) });
    if (m[1] !== undefined) out.push({ t: "strong", v: m[1] });
    else out.push({ t: "link", v: m[2], href: m[3] });
    last = re.lastIndex;
  }
  if (last < src.length) out.push({ t: "text", v: src.slice(last) });
  return out;
}

export const plain = (inl: Inline[]) => inl.map((i) => i.v).join("");

function parseFrontmatter(raw: string): { meta: Record<string, unknown>; body: string } {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error("Frontmatter fehlt");
  const meta: Record<string, unknown> = {};
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^(\w+):\s*(.*)$/);
    if (!kv) continue;
    const v = kv[2].trim();
    meta[kv[1]] = v.startsWith("[") || v.startsWith('"') ? JSON.parse(v) : v;
  }
  return { meta, body: m[2] };
}

const cells = (line: string) =>
  line
    .trim()
    .replace(/^\||\|$/g, "")
    .split("|")
    .map((c) => parseInline(c.trim()));

export function parseMarkdown(body: string): Block[] {
  const lines = body.split("\n");
  const blocks: Block[] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    let m: RegExpMatchArray | null;
    if ((m = line.match(/^(#{2,3})\s+(.*)$/))) {
      const text = m[2].trim();
      blocks.push({ type: m[1].length === 2 ? "h2" : "h3", text, id: slugify(text) });
      i++;
    } else if (/^> /.test(line)) {
      const q: string[] = [];
      while (i < lines.length && /^> /.test(lines[i])) q.push(lines[i++].slice(2).trim());
      blocks.push({ type: "quote", inline: parseInline(q.join(" ")) });
    } else if (/^\|.*\|\s*$/.test(line)) {
      const head = cells(line);
      i += 2; // Kopf + Trennzeile
      const rows: Inline[][][] = [];
      while (i < lines.length && /^\|.*\|\s*$/.test(lines[i])) rows.push(cells(lines[i++]));
      blocks.push({ type: "table", head, rows });
    } else if (/^- /.test(line)) {
      const items: Inline[][] = [];
      let checklist = false;
      while (i < lines.length && /^- /.test(lines[i])) {
        let t = lines[i++].slice(2);
        if (/^\[[ x]\] /.test(t)) {
          checklist = true;
          t = t.slice(4);
        }
        items.push(parseInline(t));
      }
      blocks.push({ type: "ul", items, checklist });
    } else if (/^\d+\. /.test(line)) {
      const items: Inline[][] = [];
      while (i < lines.length && /^\d+\. /.test(lines[i])) items.push(parseInline(lines[i++].replace(/^\d+\.\s+/, "")));
      blocks.push({ type: "ol", items });
    } else {
      const para: string[] = [];
      while (i < lines.length && lines[i].trim() && !/^(#{2,3}\s|- |\d+\. |\||> )/.test(lines[i])) para.push(lines[i++].trim());
      blocks.push({ type: "p", inline: parseInline(para.join(" ")) });
    }
  }
  return blocks;
}

/** Trennt den Abschnitt „## FAQ“ ab und liefert Frage/Antwort-Paare für Darstellung und Schema. */
function extractFaq(blocks: Block[]): { blocks: Block[]; faq: { q: string; a: string }[] } {
  const start = blocks.findIndex((b) => b.type === "h2" && b.text.toLowerCase() === "faq");
  if (start < 0) return { blocks, faq: [] };
  let end = blocks.findIndex((b, idx) => idx > start && b.type === "h2");
  if (end < 0) end = blocks.length;
  const faq: { q: string; a: string }[] = [];
  for (let k = start + 1; k < end; k++) {
    const b = blocks[k];
    if (b.type === "h3") faq.push({ q: b.text, a: "" });
    else if (b.type === "p" && faq.length) faq[faq.length - 1].a = `${faq[faq.length - 1].a} ${plain(b.inline)}`.trim();
  }
  return { blocks: [...blocks.slice(0, start), ...blocks.slice(end)], faq };
}

function load(file: string, locale: Locale): Post {
  const raw = fs.readFileSync(path.join(DIRS[locale], file), "utf8").replace(/\r\n/g, "\n");
  const { meta, body } = parseFrontmatter(raw);
  const { blocks, faq } = extractFaq(parseMarkdown(body));
  const words = body.split(/\s+/).filter(Boolean).length;
  const firstP = blocks.find((b) => b.type === "p");
  return {
    slug: file.replace(/\.md$/, ""),
    locale,
    translationOf: meta.translationOf ? String(meta.translationOf) : null,
    title: String(meta.title),
    h1: String(meta.h1 ?? meta.title),
    description: String(meta.description),
    keywords: (meta.keywords as string[]) ?? [],
    date: String(meta.date),
    product: meta.product ? String(meta.product) : null,
    blocks,
    faq,
    readingMinutes: Math.max(1, Math.round(words / 200)),
    wordCount: words,
    excerpt: firstP && firstP.type === "p" ? plain(firstP.inline) : String(meta.description),
  };
}

export const getAllPosts = cache((locale: Locale = "de"): Post[] => {
  const dir = DIRS[locale];
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => load(f, locale))
    .sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
});

export function getPost(slug: string, locale: Locale = "de"): Post | null {
  return getAllPosts(locale).find((p) => p.slug === slug) ?? null;
}

/** Alle Sprachfassungen eines Artikels (inkl. sich selbst), z. B. für hreflang */
export function translationsOf(post: Post): Partial<Record<Locale, Post>> {
  const deSlug = post.locale === "de" ? post.slug : post.translationOf;
  const out: Partial<Record<Locale, Post>> = {};
  const de = deSlug ? getPost(deSlug, "de") : null;
  if (de) out.de = de;
  const en = getAllPosts("en").find((p) => p.translationOf === deSlug);
  if (en) out.en = en;
  out[post.locale] = post;
  return out;
}

/** hreflang-Map (Pfade); x-default zeigt auf die deutsche Fassung */
export function hreflangFor(post: Post): Record<string, string> | undefined {
  const t = translationsOf(post);
  if (Object.keys(t).length < 2) return undefined;
  const langs: Record<string, string> = {};
  if (t.de) langs["de"] = postPath(t.de);
  if (t.en) langs["en"] = postPath(t.en);
  langs["x-default"] = t.de ? postPath(t.de) : postPath(post);
  return langs;
}
