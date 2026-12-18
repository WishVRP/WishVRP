import { describe, expect, it } from "vitest";
import { articleSchema, breadcrumbSchema, faqSchema, itemListSchema, organizationSchema, productSchema, websiteSchema } from "@/lib/schema";

describe("Strukturierte Daten", () => {
  it("Organization und WebSite sind über @id verknüpft und enthalten keine erfundenen Profile", () => {
    const org = organizationSchema();
    const site = websiteSchema();
    expect(org["@id"]).toBe("http://localhost:3000/#organization");
    expect((site.publisher as { "@id": string })["@id"]).toBe(org["@id"]);
    expect(org).not.toHaveProperty("sameAs");
    expect((org.logo as { url: string }).url).toMatch(/\/logo\.png$/);
  });

  it("Article enthält alle von Google empfohlenen Felder", () => {
    const a = articleSchema({ slug: "test", h1: "Titel", description: "Beschreibung", date: "2026-12-19", keywords: ["a", "b"], wordCount: 900 });
    for (const k of ["headline", "image", "datePublished", "dateModified", "author", "publisher", "mainEntityOfPage"]) expect(a).toHaveProperty(k);
    expect(a.image).toEqual(["http://localhost:3000/og/ratgeber/test.png"]);
  });

  it("Product hat ein gültiges Angebot ohne erfundene Bewertungen", () => {
    const p = productSchema({ slug: "x", name: "X", germanName: "Ix", description: "d", priceCents: 299, active: true, kind: "analysis" });
    expect(p.offers).toMatchObject({ "@type": "Offer", price: "2.99", priceCurrency: "EUR", availability: "https://schema.org/InStock" });
    expect(p).not.toHaveProperty("aggregateRating");
    expect(p).not.toHaveProperty("review");
  });

  it("Breadcrumbs beginnen bei der Startseite, ItemList und FAQ sind korrekt nummeriert", () => {
    const b = breadcrumbSchema([{ name: "Ratgeber", path: "/ratgeber/" }]) as { itemListElement: { position: number; name: string }[] };
    expect(b.itemListElement.map((i) => [i.position, i.name])).toEqual([[1, "Startseite"], [2, "Ratgeber"]]);
    const l = itemListSchema("Liste", [{ name: "a", path: "/a/" }, { name: "b", path: "/b/" }]);
    expect(l.numberOfItems).toBe(2);
    expect(faqSchema([])).toBeNull();
    expect((faqSchema([{ q: "F?", a: "A." }]) as { mainEntity: unknown[] }).mainEntity).toHaveLength(1);
  });
});
