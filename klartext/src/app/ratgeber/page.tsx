import Link from "next/link";
import { Icon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/ui/section";
import { getAllPosts, type Post } from "@/lib/blog";
import { dateDe } from "@/lib/format";
import { itemListSchema } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Ratgeber: Beziehung, Dating, Persönlichkeit & Ziele | KLARTEXT",
  description: "Ehrliche Ratgeber zu Beziehung, Nachrichten, Dating, Red Flags, Persönlichkeit, Glow-up und Lebenszielen – mit konkreten Schritten statt leerer Versprechen.",
  path: "/ratgeber/",
  languages: { de: "/ratgeber/", en: "/en/guides/", "x-default": "/ratgeber/" },
});

const PILLAR = "kommunikation-in-der-beziehung";

/** Themen-Cluster: Zuordnung über das verknüpfte Produkt */
const CLUSTERS: { title: string; products: string[]; analysis: { href: string; label: string } }[] = [
  { title: "Beziehung & Kommunikation", products: ["relationship-check"], analysis: { href: "/analysen/relationship-check/", label: "Beziehungs-Check" } },
  { title: "Nachrichten, Dating & Funkstille", products: ["message-decoder"], analysis: { href: "/analysen/message-decoder/", label: "Message Decoder" } },
  { title: "Warnsignale & Grenzen", products: ["redflag-analyzer"], analysis: { href: "/analysen/redflag-analyzer/", label: "RedFlag Analyzer" } },
  { title: "Persönlichkeit & Muster", products: ["personality-discovery"], analysis: { href: "/analysen/personality-discovery/", label: "Personality Discovery" } },
  { title: "Stil & Glow-up", products: ["glowup-analyzer"], analysis: { href: "/analysen/glowup-analyzer/", label: "GlowUp Analyzer" } },
  { title: "Ziele & Neustart", products: ["life-direction"], analysis: { href: "/analysen/life-direction/", label: "Life Direction" } },
];

function Card({ p }: { p: Post }) {
  return (
    <Link href={`/ratgeber/${p.slug}/`} className="glass glass-hover group flex h-full flex-col p-6">
      <p className="text-xs text-subtle">{dateDe(p.date)} · {p.readingMinutes} Min. Lesezeit</p>
      <h3 className="mt-3 text-lg font-semibold leading-snug">{p.h1}</h3>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{p.description}</p>
      <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-violet-soft transition-all group-hover:gap-2.5">
        Artikel lesen <Icon name="arrow" className="h-4 w-4" />
      </span>
    </Link>
  );
}

export default function BlogIndex() {
  const posts = getAllPosts();
  const pillar = posts.find((p) => p.slug === PILLAR);
  const rest = posts.filter((p) => p.slug !== PILLAR);
  return (
    <>
      <JsonLd data={itemListSchema("KLARTEXT Ratgeber", posts.map((p) => ({ name: p.h1, path: `/ratgeber/${p.slug}/` })))} />
      <PageHero
        crumbs={[{ name: "Ratgeber", path: "/ratgeber/" }]}
        eyebrow="Ratgeber"
        title="Fragen, die dich beschäftigen – ehrlich beantwortet."
        text="Einordnungen und konkrete Schritte zu Beziehung, Nachrichten, Persönlichkeit, Stil und Lebenszielen. Ohne erfundene Zahlen, ohne Drama."
      />
      <div className="container-x space-y-14">
        {pillar && (
          <section aria-labelledby="einstieg">
            <h2 id="einstieg" className="sr-only">Einstieg</h2>
            <Link href={`/ratgeber/${pillar.slug}/`} className="glass glass-hover group block p-8 sm:p-10">
              <p className="eyebrow">Einstieg · Guide</p>
              <p className="mt-3 text-2xl font-semibold sm:text-3xl">{pillar.h1}</p>
              <p className="mt-3 max-w-3xl text-muted">{pillar.description}</p>
              <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-violet-soft">Zum Guide <Icon name="arrow" className="h-4 w-4" /></span>
            </Link>
          </section>
        )}
        {CLUSTERS.map((c) => {
          const items = rest.filter((p) => p.product && c.products.includes(p.product));
          if (!items.length) return null;
          const id = c.title.toLowerCase().replace(/[^a-zäöü]+/g, "-");
          return (
            <section key={c.title} aria-labelledby={id}>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <h2 id={id} className="text-2xl font-semibold">{c.title}</h2>
                <Link href={c.analysis.href} className="text-sm text-violet-soft underline underline-offset-4">Zur Analyse: {c.analysis.label}</Link>
              </div>
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((p) => <Card key={p.slug} p={p} />)}
              </div>
            </section>
          );
        })}
        <p className="text-sm text-subtle">
          <a href="/en/guides/" hrefLang="en" lang="en" className="text-violet-soft underline underline-offset-4">Read our guides in English</a>
        </p>
      </div>
    </>
  );
}
