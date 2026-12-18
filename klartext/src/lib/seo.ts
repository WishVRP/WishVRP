import type { Metadata } from "next";

export const SITE_NAME = "KLARTEXT";

export function siteUrl(): string {
  return (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
}

/** Einheitliche Metadaten je Seite (Titel, Beschreibung, Canonical mit Slash, Open Graph). */
export function pageMeta(opts: { title: string; description: string; path: string; noindex?: boolean }): Metadata {
  const path = opts.path.endsWith("/") ? opts.path : `${opts.path}/`;
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: path },
    robots: opts.noindex ? { index: false, follow: false } : undefined,
    openGraph: { title: opts.title, description: opts.description, url: path, siteName: SITE_NAME, locale: "de_DE", type: "website" },
    twitter: { card: "summary_large_image", title: opts.title, description: opts.description },
  };
}
