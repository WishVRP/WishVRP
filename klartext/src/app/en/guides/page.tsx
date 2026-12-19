import Link from "next/link";
import { Icon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/ui/section";
import { getAllPosts } from "@/lib/blog";
import { breadcrumbSchema, itemListSchema } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Relationship & Communication Guides | KLARTEXT",
  description: "Honest, practical guides on relationships and communication – with concrete steps instead of empty promises. No made-up statistics, no drama. Start reading.",
  path: "/en/guides/",
  locale: "en",
  languages: { de: "/ratgeber/", en: "/en/guides/", "x-default": "/ratgeber/" },
});

export default function EnGuides() {
  const posts = getAllPosts("en");
  return (
    <>
      <JsonLd data={[itemListSchema("KLARTEXT Guides", posts.map((p) => ({ name: p.h1, path: `/en/guides/${p.slug}/` }))), breadcrumbSchema([{ name: "Guides", path: "/en/guides/" }], "Home")]} />
      <PageHero eyebrow="Guides" title="The questions on your mind – answered honestly." text="Practical guidance on relationships and communication. More guides are on the way; our full library is currently available in German." />
      <div className="container-x grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {posts.map((p) => (
          <Link key={p.slug} href={`/en/guides/${p.slug}/`} className="glass glass-hover group flex flex-col p-7">
            <p className="text-xs text-subtle">{new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(p.date))} · {p.readingMinutes} min read</p>
            <h2 className="mt-3 text-xl font-semibold leading-snug">{p.h1}</h2>
            <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{p.description}</p>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-violet-soft transition-all group-hover:gap-2.5">
              Read guide <Icon name="arrow" className="h-4 w-4" />
            </span>
          </Link>
        ))}
      </div>
      <p className="container-x mt-10 text-sm text-subtle">
        <span lang="de">Lieber auf Deutsch lesen? <a href="/ratgeber/" hrefLang="de" className="text-violet-soft underline">Zum deutschen Ratgeber</a></span>
      </p>
    </>
  );
}
