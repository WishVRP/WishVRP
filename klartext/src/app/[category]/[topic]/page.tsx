import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { LANDINGS, findLanding } from "@/content/landings";
import { euro } from "@/lib/format";
import { getPost } from "@/lib/blog";
import { getProduct } from "@/lib/products";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { compact, faqSchema, webPageSchema } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ category: string; topic: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, topic } = await params;
  const l = findLanding(category, topic);
  if (!l) return {};
  return pageMeta({ title: l.title, description: l.description, path: `/${l.category}/${l.topic}/` });
}

export default async function LandingPage({ params }: Props) {
  const { category, topic } = await params;
  const l = findLanding(category, topic);
  if (!l) notFound();
  const product = await getProduct(l.product);
  const guide = l.guide ? getPost(l.guide) : null;
  const cta = `/analysen/${l.product}/?lp=${encodeURIComponent(`${l.category}/${l.topic}`)}`;
  const related = LANDINGS.filter((x) => x !== l && (x.category === l.category || x.product === l.product)).slice(0, 3);

  return (
    <>
      <JsonLd data={compact([faqSchema(l.faqs), webPageSchema({ name: l.title, description: l.description, path: `/${l.category}/${l.topic}/` })])} />
      <section className="relative overflow-hidden pt-32 pb-16 sm:pt-40">
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-0 h-96 w-[52rem] -translate-x-1/2 rounded-full bg-gradient-to-r from-blue/20 via-violet/25 to-pink/20 blur-[120px]" />
        <div className="container-x relative max-w-4xl">
          <Breadcrumbs items={[{ name: l.keyword, path: `/${l.category}/${l.topic}/` }]} />
          <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">{l.h1}</h1>
          <p className="mt-6 text-xl leading-relaxed text-muted">{l.intro}</p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center animate-fade-up">
            <Link href={cta} className="btn-primary px-8 py-4 text-base">
              {l.cta} – kostenlos starten <Icon name="arrow" className="h-4 w-4" />
            </Link>
            {product && <span className="text-sm text-subtle">Vollständige Analyse: {euro(product.priceCents)} · Einmalzahlung</span>}
          </div>
        </div>
      </section>

      <div className="container-x max-w-4xl space-y-8">
        <section className="glass p-7 sm:p-10">
          <h2 className="text-2xl font-semibold sm:text-3xl">{l.problemHeading}</h2>
          <div className="mt-4 space-y-4 text-lg leading-relaxed text-muted">
            {l.problem.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </section>
        <section className="glass p-7 sm:p-10">
          <h2 className="text-2xl font-semibold sm:text-3xl">{l.analysisHeading}</h2>
          <div className="mt-4 space-y-4 text-lg leading-relaxed text-muted">
            {l.analysis.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          {product && (
            <ul className="mt-6 grid gap-2 sm:grid-cols-2">
              {product.benefits.map((b) => (
                <li key={b} className="flex gap-2 text-sm"><Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-ok" />{b}</li>
              ))}
            </ul>
          )}
        </section>
        {guide && (
          <Link href={`/ratgeber/${guide.slug}/`} className="glass glass-hover flex items-center justify-between gap-4 p-6">
            <span>
              <span className="eyebrow block">Hintergrund im Ratgeber</span>
              <span className="mt-1 block font-semibold">{guide.h1}</span>
              <span className="mt-1 block text-sm text-subtle">{guide.readingMinutes} Min. Lesezeit</span>
            </span>
            <Icon name="arrow" className="h-5 w-5 shrink-0 text-violet-soft" />
          </Link>
        )}
        <section>
          <h2 className="mb-5 text-2xl font-semibold">Häufige Fragen</h2>
          <div className="space-y-3">
            {l.faqs.map((f) => (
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
        <section className="glass relative overflow-hidden p-8 text-center sm:p-12">
          <div aria-hidden className="pointer-events-none absolute -bottom-24 left-1/2 h-60 w-[30rem] -translate-x-1/2 rounded-full bg-violet/25 blur-3xl" />
          <h2 className="relative text-3xl font-semibold">Bereit für einen zweiten Blick?</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-muted">Die erste Einschätzung ist kostenlos. Du entscheidest danach, ob du mehr möchtest.</p>
          <Link href={cta} className="btn-primary relative mt-8">{l.cta}</Link>
        </section>
        {related.length > 0 && (
          <nav aria-label="Verwandte Themen" className="pt-6">
            <h2 className="mb-4 text-lg font-semibold">Verwandte Themen</h2>
            <ul className="grid gap-3 sm:grid-cols-3">
              {related.map((r) => (
                <li key={r.topic}>
                  <Link href={`/${r.category}/${r.topic}/`} className="glass glass-hover block p-5 text-sm">{r.h1}</Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </>
  );
}
