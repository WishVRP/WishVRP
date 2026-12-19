import type { Metadata } from "next";

export const SITE_NAME = "KLARTEXT";

export function siteUrl(): string {
  return (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
}

/** Einheitliche Metadaten je Seite (Titel, Beschreibung, Canonical mit Slash, Open Graph). */
/** Hängt „ | KLARTEXT“ nur an, wenn der Title danach höchstens 60 Zeichen hat. */
export function fitTitle(title: string): string {
  const suffix = ` | ${SITE_NAME}`;
  const base = title.endsWith(suffix) ? title.slice(0, -suffix.length) : title;
  return (base + suffix).length <= 60 ? base + suffix : base;
}

/** Baut eine Meta-Description mit 140–160 Zeichen aus Bausteinen, ohne mitten im Wort abzuschneiden. */
export function fitDescription(main: string, extras: string[]): string {
  let out = main.trim();
  for (const e of extras) {
    if (out.length >= 140) break;
    const next = `${out} ${e}`;
    if (next.length <= 160) out = next;
  }
  if (out.length > 160) out = `${out.slice(0, 157).replace(/\s+\S*$/, "")} …`;
  return out;
}

export function pageMeta(opts: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
  image?: string;
  locale?: "de" | "en";
  languages?: Record<string, string>;
}): Metadata {
  const path = opts.path.endsWith("/") ? opts.path : `${opts.path}/`;
  opts = { ...opts, title: fitTitle(opts.title) };
  const image = { url: opts.image ?? "/og/default.png", width: 1200, height: 630, alt: opts.title };
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: path, ...(opts.languages ? { languages: opts.languages } : {}) },
    robots: opts.noindex ? { index: false, follow: false } : undefined,
    openGraph: { title: opts.title, description: opts.description, url: path, siteName: SITE_NAME, locale: opts.locale === "en" ? "en_US" : "de_DE", type: "website", images: [image] },
    twitter: { card: "summary_large_image", title: opts.title, description: opts.description, images: [image.url] },
  };
}
