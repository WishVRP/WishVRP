import type { Metadata } from "next";
import Link from "next/link";
import { core } from "@/config/pages";
import { einsetzen } from "@/config/katalog";
import { abs, isIndexable, site } from "@/config/site";
import { getKatalog, inhalt } from "./inhalte";

type PageSeo = { title: string; description: string; path: string; index?: boolean; type?: "website" | "article"; image?: string };

export function meta({ title, description, path, index = true, type = "website", image }: PageSeo): Metadata {
  const img = image ?? `/vorschau/?p=${encodeURIComponent(path)}`;
  return {
    title: { absolute: title }, description, alternates: { canonical: abs(path) },
    robots: isIndexable && index ? { index: true, follow: true, "max-image-preview": "large" } : { index: false, follow: index },
    openGraph: { title, description, url: abs(path), siteName: site.name, locale: "de_DE", type, images: [{ url: abs(img), width: 1200, height: 630, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [abs(img)] },
  };
}

export type SeoPflege = Record<string, { title?: string; description?: string }>;
/** Titel und Beschreibung aus der Seitenliste, überlagert von gepflegten Werten aus dem internen Bereich. Preise kommen aus dem Katalog. */
export async function coreMeta(path: string): Promise<Metadata> {
  const c = core(path), k = await getKatalog(), p = (await inhalt<SeoPflege>("seo"))?.[path];
  return meta({ ...c, title: einsetzen(k, p?.title || c.title), description: einsetzen(k, p?.description || c.description) });
}

/** "<" wird maskiert, damit Inhalte das Skript-Element nicht verlassen können. */
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...data }).replace(/</g, "\\u003c") }} />;
}

export type Crumb = { name: string; path: string };
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all = [{ name: "Startseite", path: "/" }, ...items];
  return (
    <>
      <nav className="krumen" aria-label="Sie sind hier">
        <ol>{all.map((c, i) => <li key={c.path}>{i < all.length - 1 ? <Link href={c.path}>{c.name}</Link> : <span aria-current="page">{c.name}</span>}</li>)}</ol>
      </nav>
      <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: abs(c.path) })) }} />
    </>
  );
}
