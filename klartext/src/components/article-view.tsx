import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { Markdown } from "@/components/markdown";
import { ProductIcon } from "@/components/ui/product-card";
import { LANDINGS } from "@/content/landings";
import { getAllPosts, hreflangFor, postPath, translationsOf, type Locale, type Post } from "@/lib/blog";
import { euro } from "@/lib/format";
import { getProduct } from "@/lib/products";
import { articleSchema, breadcrumbSchema, compact, faqSchema } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";

const T = {
  de: {
    section: "Ratgeber",
    index: "/ratgeber/",
    home: "Startseite",
    crumbs: "Brotkrumen",
    toc: "Inhalt",
    faq: "Häufige Fragen",
    read: (n: number) => `${n} Min. Lesezeit`,
    byline: "KLARTEXT-Redaktion",
    date: (d: string) => new Intl.DateTimeFormat("de-DE", { dateStyle: "medium" }).format(new Date(d)),
    cta: "Kostenlos starten",
    price: (p: string) => `Erste Einschätzung kostenlos · vollständige Analyse ${p} · kein Abo`,
    disclaimer:
      "Dieser Artikel dient der allgemeinen Orientierung und ersetzt keine psychologische, medizinische oder rechtliche Beratung. In akuten Krisen: Telefonseelsorge 0800 111 0 111 · Notruf 112.",
    more: "Weiterlesen",
    moreLabel: "Weitere Artikel",
    other: { lang: "en" as const, text: "Also available in English" },
  },
  en: {
    section: "Guides",
    index: "/en/guides/",
    home: "Home",
    crumbs: "Breadcrumb",
    toc: "Contents",
    faq: "Frequently asked questions",
    read: (n: number) => `${n} min read`,
    byline: "KLARTEXT editorial team",
    date: (d: string) => new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(d)),
    cta: "Try it (in German)",
    price: (p: string) => `Available in German · free first assessment · full analysis ${p} · no subscription`,
    disclaimer:
      "This guide is for general information only and is not a substitute for psychological, medical or legal advice. In an emergency, call your local emergency number.",
    more: "Keep reading",
    moreLabel: "More guides",
    other: { lang: "de" as const, text: "Auch auf Deutsch lesen" },
  },
};

export function articleMetadata(post: Post): Metadata {
  const path = postPath(post);
  const image = post.locale === "en" ? `/og/en/guides/${post.slug}.png` : `/og/ratgeber/${post.slug}.png`;
  const meta = pageMeta({ title: `${post.title} | KLARTEXT`, description: post.description, path, image, locale: post.locale, languages: hreflangFor(post) });
  return {
    ...meta,
    keywords: post.keywords,
    openGraph: { ...meta.openGraph, type: "article", publishedTime: post.date, modifiedTime: post.date, section: T[post.locale].section, tags: post.keywords },
  };
}

export async function ArticleView({ post }: { post: Post }) {
  const t = T[post.locale];
  const product = post.product ? await getProduct(post.product) : null;
  const toc = post.blocks.filter((b) => b.type === "h2");
  const short = post.title.split(":")[0];
  const other = translationsOf(post)[t.other.lang as Locale];
  // Rückverweis auf Themenseiten, die diesen Artikel als Hintergrund verlinken (beidseitige Verlinkung)
  const topics = post.locale === "de" ? LANDINGS.filter((l) => l.guide === post.slug) : [];
  const related = getAllPosts(post.locale)
    .filter((p) => p.slug !== post.slug)
    .sort((a, b) => Number(b.product === post.product) - Number(a.product === post.product))
    .slice(0, 3);

  return (
    <article className="container-x max-w-3xl pt-28 sm:pt-36">
      <JsonLd
        data={compact([
          articleSchema({ ...post }),
          faqSchema(post.faq),
          breadcrumbSchema([{ name: t.section, path: t.index }, { name: short, path: postPath(post) }], t.home),
        ])}
      />
      <nav aria-label={t.crumbs} className="mb-6 flex flex-wrap items-center justify-between gap-3 text-sm text-subtle">
        <span>
          <Link href={t.index} className="hover:text-fg">{t.section}</Link> <span aria-hidden>/</span> <span className="text-muted">{short}</span>
        </span>
        {other && (
          <a href={postPath(other)} hrefLang={other.locale} lang={other.locale} className="chip hover:text-fg">
            {t.other.text} →
          </a>
        )}
      </nav>
      <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">{post.h1}</h1>
      <p className="mt-4 text-sm text-subtle">{t.date(post.date)} · {t.read(post.readingMinutes)} · {t.byline}</p>

      {toc.length > 2 && (
        <nav aria-label={t.toc} className="glass mt-10 p-6">
          <p className="mb-3 text-sm font-semibold">{t.toc}</p>
          <ol className="space-y-1.5 text-sm text-muted">
            {toc.map((h) => h.type === "h2" && (
              <li key={h.id}><a href={`#${h.id}`} className="hover:text-fg">{h.text}</a></li>
            ))}
            {post.faq.length > 0 && <li><a href="#faq" className="hover:text-fg">{t.faq}</a></li>}
          </ol>
        </nav>
      )}

      <div className="mt-10">
        <Markdown blocks={post.blocks} locale={post.locale} />
      </div>

      {post.faq.length > 0 && (
        <section id="faq" className="mt-14 scroll-mt-24">
          <h2 className="mb-5 text-2xl font-semibold sm:text-3xl">{t.faq}</h2>
          <div className="space-y-3">
            {post.faq.map((f) => (
              <details key={f.q} className="glass group p-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {f.q}
                  <span className="text-violet-soft transition group-open:rotate-45" aria-hidden>+</span>
                </summary>
                <p className="mt-3 leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {product && (
        <aside className="glass relative mt-14 overflow-hidden p-7 sm:p-9">
          <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-pink/20 blur-3xl" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
            <ProductIcon icon={product.icon} />
            <div className="flex-1">
              {post.locale === "de" ? (
                <p className="text-xl font-semibold">{product.name}: {product.tagline}</p>
              ) : (
                <p className="text-xl font-semibold">{product.name}: an AI-supported look at your relationship situation</p>
              )}
              <p className="mt-1 text-sm text-muted">{t.price(euro(product.priceCents, post.locale))}</p>
            </div>
            {/* Aus englischen Guides als <a>: Sprachwechsel braucht einen vollständigen Seitenaufbau */}
            {(() => {
              const href = `/analysen/${product.slug}/?lp=${encodeURIComponent(`${post.locale === "en" ? "en/" : ""}ratgeber/${post.slug}`)}`;
              const content = (<>{t.cta} <Icon name="arrow" className="h-4 w-4" /></>);
              return post.locale === "en" ? (
                <a href={href} hrefLang="de" className="btn-primary shrink-0">{content}</a>
              ) : (
                <Link href={href} className="btn-primary shrink-0">{content}</Link>
              );
            })()}
          </div>
        </aside>
      )}

      {topics.length > 0 && (
        <nav aria-label="Passende Themenseiten" className="mt-10">
          <h2 className="mb-3 text-lg font-semibold">Direkt zur passenden Analyse</h2>
          <ul className="flex flex-wrap gap-2">
            {topics.map((l) => (
              <li key={l.topic}>
                <Link href={`/${l.category}/${l.topic}/`} className="chip hover:border-violet/50 hover:text-fg">{l.title.replace(/ \| KLARTEXT$/, "")}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <p className="mt-10 text-xs leading-relaxed text-subtle">{t.disclaimer}</p>

      {related.length > 0 && (
        <nav aria-label={t.moreLabel} className="mt-14">
          <h2 className="mb-4 text-lg font-semibold">{t.more}</h2>
          <ul className="grid gap-3 sm:grid-cols-3">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={postPath(r)} className="glass glass-hover block h-full p-5 text-sm">{r.h1}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </article>
  );
}
