import { describe, expect, it } from "vitest";
import { LANDINGS } from "@/content/landings";
import { getAllPosts, parseInline, parseMarkdown, type Block } from "@/lib/blog";
import { PRODUCT_SEEDS } from "@/products/catalog";

const posts = getAllPosts();
const internalPaths = new Set([
  "/",
  "/analysen/",
  "/ratgeber/",
  "/faq/",
  "/ki-hinweise/",
  "/datenschutz/",
  "/so-funktioniert-es/",
  "/fakten/",
  ...PRODUCT_SEEDS.map((p) => `/analysen/${p.slug}/`),
  ...LANDINGS.map((l) => `/${l.category}/${l.topic}/`),
  ...posts.map((p) => `/ratgeber/${p.slug}/`),
]);

function links(blocks: Block[]): string[] {
  const out: string[] = [];
  const scan = (inl: ReturnType<typeof parseInline>) => inl.forEach((i) => i.t === "link" && out.push(i.href));
  for (const b of blocks) {
    if (b.type === "p" || b.type === "quote") scan(b.inline);
    if (b.type === "ul" || b.type === "ol") b.items.forEach(scan);
    if (b.type === "table") [b.head, ...b.rows].forEach((r) => r.forEach(scan));
  }
  return out;
}

describe("Markdown-Parser", () => {
  it("erkennt Überschriften, Listen, Checklisten, Tabellen, fett und Links", () => {
    const b = parseMarkdown("## Titel Ä\n\nText **fett** und [Link](/x/).\n\n- [ ] a\n- [ ] b\n\n1. eins\n2. zwei\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\n> Zitat\n");
    expect(b.map((x) => x.type)).toEqual(["h2", "p", "ul", "ol", "table", "quote"]);
    expect(b[0]).toMatchObject({ id: "titel-ae" });
    expect(b[2]).toMatchObject({ checklist: true });
    expect(parseInline("a **b** [c](/d/)")).toEqual([
      { t: "text", v: "a " },
      { t: "strong", v: "b" },
      { t: "text", v: " " },
      { t: "link", v: "c", href: "/d/" },
    ]);
  });
});

describe("Ratgeber-Artikel", () => {
  it("es gibt mindestens 10 Artikel mit eindeutigen Slugs", () => {
    expect(posts.length).toBeGreaterThanOrEqual(10);
    expect(new Set(posts.map((p) => p.slug)).size).toBe(posts.length);
  });

  for (const p of posts) {
    describe(p.slug, () => {
      it("hat SEO-konforme Metadaten", () => {
        expect(p.slug).toMatch(/^[a-z0-9-]+$/);
        expect(p.title.length, "Title-Tag ≤ 60 Zeichen").toBeLessThanOrEqual(60);
        expect(p.description.length, `Description 140–160 Zeichen (ist ${p.description.length})`).toBeGreaterThanOrEqual(140);
        expect(p.description.length).toBeLessThanOrEqual(160);
        expect(p.keywords.length).toBeGreaterThanOrEqual(3);
        expect(p.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      });
      it("hat Struktur, FAQ und ein existierendes Produkt", () => {
        expect(p.blocks.filter((b) => b.type === "h2").length).toBeGreaterThanOrEqual(3);
        expect(p.faq.length).toBeGreaterThanOrEqual(3);
        expect(p.faq.every((f) => f.a.length > 20)).toBe(true);
        expect(PRODUCT_SEEDS.some((s) => s.slug === p.product)).toBe(true);
        expect(p.readingMinutes).toBeGreaterThanOrEqual(4);
      });
      it("verlinkt nur auf existierende interne Seiten", () => {
        for (const href of links(p.blocks)) {
          if (href.startsWith("http")) expect(href).toMatch(/^https:\/\//);
          else expect(internalPaths.has(href), `Toter Link ${href}`).toBe(true);
        }
      });
    });
  }
});
