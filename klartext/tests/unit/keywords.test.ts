import { describe, expect, it } from "vitest";
import { LANDINGS } from "@/content/landings";
import { getAllPosts } from "@/lib/blog";

const norm = (s: string) => s.toLowerCase().replace(/[^a-zäöüß0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const posts = getAllPosts();

describe("Keyword-Zuordnung (keine Kannibalisierung)", () => {
  it("jede Seite hat ein eigenes primäres Keyword", () => {
    const primaries = [...LANDINGS.map((l) => ({ page: `/${l.category}/${l.topic}/`, kw: norm(l.keyword) })), ...posts.map((p) => ({ page: `/ratgeber/${p.slug}/`, kw: norm(p.keywords[0]) }))];
    const seen = new Map<string, string>();
    for (const { page, kw } of primaries) {
      expect(seen.has(kw), `„${kw}“ doppelt: ${seen.get(kw)} und ${page}`).toBe(false);
      seen.set(kw, page);
    }
  });

  it("Primär-Keywords von Landingpages tauchen nicht als Keyword eines Artikels auf", () => {
    const articleKws = new Set(posts.flatMap((p) => p.keywords.map(norm)));
    for (const l of LANDINGS) expect(articleKws.has(norm(l.keyword)), `${l.keyword} kollidiert mit Artikel`).toBe(false);
  });

  it("keine zwei Seiten haben denselben Title", () => {
    const titles = [...LANDINGS.map((l) => norm(l.title.replace(/\| KLARTEXT$/, ""))), ...posts.map((p) => norm(p.title))];
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("Landingpages: Description 140–160 Zeichen, Keyword im Title, verlinkter Ratgeber existiert", () => {
    for (const l of LANDINGS) {
      expect(l.description.length, `${l.topic}: ${l.description.length}`).toBeGreaterThanOrEqual(140);
      expect(l.description.length, `${l.topic}: ${l.description.length}`).toBeLessThanOrEqual(160);
      const firstWord = norm(l.keyword).split(" ")[0];
      expect(norm(l.title), `${l.topic}: Keyword im Title`).toContain(firstWord);
      if (l.guide) expect(posts.some((p) => p.slug === l.guide), `${l.topic}: Ratgeber ${l.guide}`).toBe(true);
    }
  });
});
