import { describe, expect, it } from "vitest";
import { getAllPosts, getPost, hreflangFor, postPath, translationsOf } from "@/lib/blog";

const en = getAllPosts("en");

describe("Englische Guides", () => {
  it("es gibt mindestens einen englischen Artikel", () => {
    expect(en.length).toBeGreaterThanOrEqual(1);
  });

  for (const p of en) {
    describe(p.slug, () => {
      it("hat SEO-konforme Metadaten und verweist auf ein existierendes Original", () => {
        expect(p.slug).toMatch(/^[a-z0-9-]+$/);
        expect(`${p.title} | KLARTEXT`.length <= 60 || p.title.length <= 60).toBe(true);
        expect(p.description.length).toBeGreaterThanOrEqual(140);
        expect(p.description.length).toBeLessThanOrEqual(160);
        expect(p.translationOf).toBeTruthy();
        expect(getPost(p.translationOf!, "de"), `Original ${p.translationOf}`).not.toBeNull();
        expect(p.faq.length).toBeGreaterThanOrEqual(3);
      });

      it("hreflang ist in beide Richtungen konsistent, x-default zeigt auf Deutsch", () => {
        const de = getPost(p.translationOf!, "de")!;
        const fromEn = hreflangFor(p)!;
        const fromDe = hreflangFor(de)!;
        expect(fromEn).toEqual(fromDe);
        expect(fromEn).toEqual({ de: postPath(de), en: postPath(p), "x-default": postPath(de) });
        expect(translationsOf(de).en?.slug).toBe(p.slug);
      });

      it("enthält keine deutschen Hilfetelefon-Nummern (lokalisiert)", () => {
        const text = JSON.stringify(p.blocks);
        expect(text).not.toContain("0800 111 0 111");
        expect(text).not.toContain("116 016");
      });
    });
  }

  it("deutsche Artikel ohne Übersetzung haben kein hreflang", () => {
    const untranslated = getAllPosts("de").find((d) => !en.some((e) => e.translationOf === d.slug))!;
    expect(hreflangFor(untranslated)).toBeUndefined();
  });
});

import { euro } from "@/lib/format";
describe("Währungsformat je Sprache", () => {
  it("formatiert Euro deutsch und englisch", () => {
    expect(euro(299)).toMatch(/^2,99\s€$/);
    expect(euro(299, "en")).toBe("€2.99");
  });
});
