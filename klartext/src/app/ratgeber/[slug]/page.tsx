import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { Markdown } from "@/components/markdown";
import { ProductIcon } from "@/components/ui/product-card";
import { getAllPosts, getPost } from "@/lib/blog";
import { dateDe, euro } from "@/lib/format";
import { getProduct } from "@/lib/products";
import { pageMeta, siteUrl } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  const meta = pageMeta({ title: `${post.title} | KLARTEXT`, description: post.description, path: `/ratgeber/${post.slug}/` });
  return { ...meta, keywords: post.keywords, openGraph: { ...meta.openGraph, type: "article", publishedTime: post.date } };
}

export default async function PostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const product = post.product ? await getProduct(post.product) : null;
  const url = `${siteUrl()}/ratgeber/${post.slug}/`;
  const toc = post.blocks.filter((b) => b.type === "h2");
  const related = getAllPosts()
    .filter((p) => p.slug !== post.slug)
    .sort((a, b) => Number(b.product === post.product) - Number(a.product === post.product))
    .slice(0, 3);

  return (
    <article className="container-x max-w-3xl pt-28 sm:pt-36">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: post.h1,
            description: post.description,
            inLanguage: "de-DE",
            datePublished: post.date,
            dateModified: post.date,
            mainEntityOfPage: url,
            keywords: post.keywords.join(", "),
            author: { "@type": "Organization", name: "KLARTEXT" },
            publisher: { "@type": "Organization", name: "KLARTEXT", logo: { "@type": "ImageObject", url: `${siteUrl()}/icon.svg` } },
          },
          ...(post.faq.length
            ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: post.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) }]
            : []),
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Ratgeber", item: `${siteUrl()}/ratgeber/` },
              { "@type": "ListItem", position: 2, name: post.h1, item: url },
            ],
          },
        ]}
      />
      <nav aria-label="Brotkrumen" className="mb-6 text-sm text-subtle">
        <Link href="/ratgeber/" className="hover:text-fg">Ratgeber</Link> <span aria-hidden>/</span> <span className="text-muted">{post.title.split(":")[0]}</span>
      </nav>
      <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">{post.h1}</h1>
      <p className="mt-4 text-sm text-subtle">{dateDe(post.date)} · {post.readingMinutes} Min. Lesezeit · KLARTEXT-Redaktion</p>

      {toc.length > 2 && (
        <nav aria-label="Inhalt" className="glass mt-10 p-6">
          <p className="mb-3 text-sm font-semibold">Inhalt</p>
          <ol className="space-y-1.5 text-sm text-muted">
            {toc.map((h) => h.type === "h2" && (
              <li key={h.id}><a href={`#${h.id}`} className="hover:text-fg">{h.text}</a></li>
            ))}
            {post.faq.length > 0 && <li><a href="#faq" className="hover:text-fg">Häufige Fragen</a></li>}
          </ol>
        </nav>
      )}

      <div className="mt-10">
        <Markdown blocks={post.blocks} />
      </div>

      {post.faq.length > 0 && (
        <section id="faq" className="mt-14 scroll-mt-24">
          <h2 className="mb-5 text-2xl font-semibold sm:text-3xl">Häufige Fragen</h2>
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
              <p className="text-xl font-semibold">{product.name}: {product.tagline}</p>
              <p className="mt-1 text-sm text-muted">Erste Einschätzung kostenlos · vollständige Analyse {euro(product.priceCents)} · kein Abo</p>
            </div>
            <Link href={`/analysen/${product.slug}/?lp=${encodeURIComponent(`ratgeber/${post.slug}`)}`} className="btn-primary shrink-0">
              Kostenlos starten <Icon name="arrow" className="h-4 w-4" />
            </Link>
          </div>
        </aside>
      )}

      <p className="mt-10 text-xs leading-relaxed text-subtle">
        Dieser Artikel dient der allgemeinen Orientierung und ersetzt keine psychologische, medizinische oder rechtliche Beratung. In akuten Krisen:
        Telefonseelsorge 0800 111 0 111 · Notruf 112.
      </p>

      {related.length > 0 && (
        <nav aria-label="Weitere Artikel" className="mt-14">
          <h2 className="mb-4 text-lg font-semibold">Weiterlesen</h2>
          <ul className="grid gap-3 sm:grid-cols-3">
            {related.map((r) => (
              <li key={r.slug}>
                <Link href={`/ratgeber/${r.slug}/`} className="glass glass-hover block h-full p-5 text-sm">{r.h1}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </article>
  );
}
