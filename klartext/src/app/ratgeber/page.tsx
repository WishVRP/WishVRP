import Link from "next/link";
import { Icon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/ui/section";
import { breadcrumbSchema, itemListSchema } from "@/lib/schema";
import { getAllPosts } from "@/lib/blog";
import { dateDe } from "@/lib/format";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Ratgeber: Beziehung, Dating, Persönlichkeit & Ziele | KLARTEXT",
  description: "Ehrliche Ratgeber zu Beziehung, Nachrichten, Dating, Red Flags, Persönlichkeit, Glow-up und Lebenszielen – mit konkreten Schritten statt leerer Versprechen.",
  path: "/ratgeber/",
  languages: { de: "/ratgeber/", en: "/en/guides/", "x-default": "/ratgeber/" },
});

export default function BlogIndex() {
  const posts = getAllPosts();
  return (
    <>
      <JsonLd data={[itemListSchema("KLARTEXT Ratgeber", posts.map((p) => ({ name: p.h1, path: `/ratgeber/${p.slug}/` }))), breadcrumbSchema([{ name: "Ratgeber", path: "/ratgeber/" }])]} />
      <PageHero
        eyebrow="Ratgeber"
        title="Fragen, die dich beschäftigen – ehrlich beantwortet."
        text="Einordnungen und konkrete Schritte zu Beziehung, Nachrichten, Persönlichkeit, Stil und Lebenszielen. Ohne erfundene Zahlen, ohne Drama."
      />
      <div className="container-x grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p) => (
          <Link key={p.slug} href={`/ratgeber/${p.slug}/`} className="glass glass-hover group flex flex-col p-7">
            <p className="text-xs text-subtle">{dateDe(p.date)} · {p.readingMinutes} Min. Lesezeit</p>
            <h2 className="mt-3 text-xl font-semibold leading-snug">{p.h1}</h2>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{p.description}</p>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-violet-soft transition-all group-hover:gap-2.5">
              Weiterlesen <Icon name="arrow" className="h-4 w-4" />
            </span>
          </Link>
        ))}
      </div>
    </>
  );
}
