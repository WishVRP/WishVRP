/**
 * Zentrale Bausteine für strukturierte Daten (schema.org, JSON-LD).
 * Grundsatz: nur Angaben, die belegt sind – keine erfundenen Bewertungen, Autoren oder Profile.
 */
import type { Product } from "@/db/schema";
import { siteUrl, SITE_NAME } from "./seo";

type Json = Record<string, unknown>;

export const ORG_ID = () => `${siteUrl()}/#organization`;
export const WEBSITE_ID = () => `${siteUrl()}/#website`;
const abs = (path: string) => (path.startsWith("http") ? path : `${siteUrl()}${path}`);

export function organizationSchema(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORG_ID(),
    name: SITE_NAME,
    alternateName: ["KLARTEXT KI-Analysen", "KLARTEXT – Persönliche KI-Analysen"],
    // Abgrenzung zum gleichlautenden deutschen Wort „Klartext“ (Entity-Disambiguierung für Such- und KI-Systeme)
    disambiguatingDescription:
      "KLARTEXT ist eine deutschsprachige Online-Plattform für KI-gestützte Einschätzungen zu Beziehung, Nachrichten, Persönlichkeit, Stil und Lebenszielen – mit kostenloser Vorschau und Einmalzahlung statt Abo.",
    slogan: "Manchmal brauchst du einfach KLARTEXT.",
    knowsLanguage: ["de", "en"],
    url: `${siteUrl()}/`,
    logo: { "@type": "ImageObject", url: abs("/logo.png"), width: 512, height: 512 },
    description: "KI-gestützte Einschätzungen zu Beziehung, Nachrichten, Persönlichkeit, Stil und Lebenszielen.",
    // sameAs, Adresse, Kontakt: erst ergänzen, wenn Profile/Impressum feststehen (nichts erfinden)
  };
}

export function websiteSchema(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID(),
    name: SITE_NAME,
    url: `${siteUrl()}/`,
    inLanguage: "de-DE",
    publisher: { "@id": ORG_ID() },
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[], home = "Startseite"): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: home, path: "/" }, ...items].map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: abs(it.path),
    })),
  };
}

export function faqSchema(faq: { q: string; a: string }[]): Json | null {
  if (!faq.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

export function articleSchema(post: {
  slug: string;
  h1: string;
  description: string;
  date: string;
  keywords: string[];
  wordCount: number;
  locale?: "de" | "en";
}): Json {
  const en = post.locale === "en";
  const url = abs(en ? `/en/guides/${post.slug}/` : `/ratgeber/${post.slug}/`);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: post.h1.slice(0, 110),
    description: post.description,
    image: [abs(en ? `/og/en/guides/${post.slug}.png` : `/og/ratgeber/${post.slug}.png`)],
    inLanguage: en ? "en" : "de-DE",
    datePublished: post.date,
    dateModified: post.date,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    keywords: post.keywords.join(", "),
    wordCount: post.wordCount,
    isPartOf: { "@id": WEBSITE_ID() },
    author: { "@type": "Organization", "@id": ORG_ID(), name: SITE_NAME, url: `${siteUrl()}/ueber-uns/` },
    publisher: { "@id": ORG_ID() },
  };
}

export function productSchema(p: Pick<Product, "slug" | "name" | "germanName" | "description" | "priceCents" | "active" | "kind">): Json {
  const url = abs(`/analysen/${p.slug}/`);
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: p.germanName ? `${p.name} (${p.germanName})` : p.name,
    description: p.description,
    url,
    image: [abs("/og/default.png")],
    category: p.kind === "bundle" ? "Analysepaket" : "KI-gestützte Analyse",
    brand: { "@type": "Brand", name: SITE_NAME },
    offers: {
      "@type": "Offer",
      url,
      price: (p.priceCents / 100).toFixed(2),
      priceCurrency: "EUR",
      availability: p.active ? "https://schema.org/InStock" : "https://schema.org/Discontinued",
      seller: { "@id": ORG_ID() },
    },
    // Bewertungen (aggregateRating/review) bewusst nicht gesetzt: erst mit echten, überprüfbaren Bewertungen ergänzen.
  };
}

export function itemListSchema(name: string, items: { name: string; path: string }[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, url: abs(it.path), name: it.name })),
  };
}

export function webPageSchema(p: { name: string; description: string; path: string; type?: "WebPage" | "AboutPage" | "CollectionPage" }): Json {
  return {
    "@context": "https://schema.org",
    "@type": p.type ?? "WebPage",
    "@id": `${abs(p.path)}#webpage`,
    url: abs(p.path),
    name: p.name,
    description: p.description,
    inLanguage: "de-DE",
    isPartOf: { "@id": WEBSITE_ID() },
    publisher: { "@id": ORG_ID() },
  };
}

export const compact = (list: (Json | null)[]) => list.filter((x): x is Json => x !== null);
