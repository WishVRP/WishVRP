import type { Metadata } from "next";

export const SITE_NAME = "KLARTEXT";

export function siteUrl(): string {
  return (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
}

/** Einheitliche Metadaten je Seite (Titel, Beschreibung, Canonical mit Slash, Open Graph). */
export function pageMeta(opts: { title: string; description: string; path: string; noindex?: boolean; image?: string }): Metadata {
  const path = opts.path.endsWith("/") ? opts.path : `${opts.path}/`;
  const image = { url: opts.image ?? "/og/default.png", width: 1200, height: 630, alt: opts.title };
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: path },
    robots: opts.noindex ? { index: false, follow: false } : undefined,
    openGraph: { title: opts.title, description: opts.description, url: path, siteName: SITE_NAME, locale: "de_DE", type: "website", images: [image] },
    twitter: { card: "summary_large_image", title: opts.title, description: opts.description, images: [image.url] },
  };
}
