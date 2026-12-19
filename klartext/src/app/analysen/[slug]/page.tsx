import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GiftBuy } from "@/components/analysis/gift-buy";
import { findAnalysisByToken, readReport } from "@/lib/analyses/service";
import { crossSellFor } from "@/products/cross-sell";
import { Wizard } from "@/components/analysis/wizard";
import { Icon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ProductIcon } from "@/components/ui/product-card";
import { LANDINGS } from "@/content/landings";
import { getCurrentUser } from "@/lib/auth";
import { getAllPosts } from "@/lib/blog";
import { euro } from "@/lib/format";
import { getProduct } from "@/lib/products";
import { breadcrumbSchema, productSchema } from "@/lib/schema";
import { fitDescription, pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ lp?: string; von?: string; geschenk?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return {};
  const extras =
    p.kind === "bundle"
      ? [`Paketpreis ${euro(p.priceCents)}, Einmalzahlung ohne Abo.`, "Code 12 Monate gültig.", "Jetzt Paket sichern."]
      : [`Erste Einschätzung kostenlos, vollständige Analyse ${euro(p.priceCents)}.`, "Einmalzahlung, kein Abo.", "Ohne Konto starten.", "Jetzt starten."];
  return pageMeta({ title: `${p.name} – ${p.germanName} | KLARTEXT`, description: fitDescription(p.tagline, extras), path: `/analysen/${p.slug}/` });
}

export default async function ProductPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { lp, von, geschenk } = await searchParams;
  const product = await getProduct(slug);
  if (!product || product.kind === "followup") notFound();
  const user = await getCurrentUser();
  const isBundle = product.kind === "bundle";
  // Zusatz-Analyse aus einem fertigen Bericht: Zusammenfassung als bearbeitbaren Startpunkt übernehmen
  let initialAnswers: Record<string, string> | undefined;
  let prefillNote: string | null = null;
  if (von && !isBundle) {
    const src = await findAnalysisByToken(von);
    const rep = src && src.analysis.fullStatus === "ready" ? readReport(src.analysis) : null;
    const cs = src ? crossSellFor(src.product.slug, product.slug) : null;
    const q = cs?.field ? product.questions.find((x) => x.id === cs.field) : null;
    if (rep && q) {
      initialAnswers = { [q.id]: rep.summary.slice(0, q.maxLength ?? 2000) };
      prefillNote = `Aus deinem ${src!.product.name}-Bericht haben wir die Zusammenfassung deiner Situation übernommen. Du kannst sie im Fragebogen frei anpassen.`;
    }
  }
  // Interne Verlinkung: passende Themenseiten und Ratgeber zum Produkt
  const topics = LANDINGS.filter((l) => l.product === product.slug);
  const guides = getAllPosts().filter((p) => p.product === product.slug).slice(0, 6);

  return (
    <div className="container-x pt-28 sm:pt-36">
      <JsonLd data={[productSchema(product), breadcrumbSchema([{ name: "Alle Analysen", path: "/analysen/" }, { name: product.name, path: `/analysen/${product.slug}/` }])]} />
      <Breadcrumbs withSchema={false} items={[{ name: "Alle Analysen", path: "/analysen/" }, { name: product.name, path: `/analysen/${product.slug}/` }]} />
      <div className="grid gap-10 lg:grid-cols-[1fr_1.35fr] lg:gap-14">
        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <ProductIcon icon={product.icon} />
          <div>
            <h1 className="text-4xl font-semibold sm:text-5xl">{product.name}</h1>
            <p className="mt-1 text-subtle">{product.germanName}</p>
          </div>
          <p className="text-lg leading-relaxed text-fg/90">{product.tagline}</p>
          <p className="leading-relaxed text-muted">{product.description}</p>
          {product.entryQuestions.length > 0 && (
            <div>
              <p className="mb-3 text-sm font-medium">Diese Fragen kannst du damit klären:</p>
              <ul className="flex flex-wrap gap-2">
                {product.entryQuestions.map((q) => (
                  <li key={q} className="chip">{q}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="glass p-5">
            <dl className="space-y-2 text-sm">
              {!isBundle && (
                <div className="flex justify-between">
                  <dt className="text-muted">Erste Einschätzung</dt>
                  <dd className="font-semibold text-ok">kostenlos</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted">{isBundle ? "Paketpreis" : "Vollständige Analyse"}</dt>
                <dd className="font-semibold">{euro(product.priceCents)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted">Zahlungsart</dt>
                <dd>Einmalzahlung, kein Abo</dd>
              </div>
            </dl>
            <ul className="mt-4 space-y-2 border-t border-line pt-4 text-sm text-muted">
              {product.benefits.map((b) => (
                <li key={b} className="flex gap-2">
                  <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-ok" /> {b}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <section aria-label={isBundle ? "Paket kaufen" : "Analyse starten"}>
          {isBundle ? (
            <div className="glass space-y-6 p-6 sm:p-8">
              <h2 className="text-2xl font-semibold">So funktioniert das Paket</h2>
              <ol className="list-decimal space-y-2 pl-5 text-muted">
                <li>Du kaufst das Paket per Einmalzahlung.</li>
                <li>Du erhältst einen Paket-Code (per E-Mail und auf der Bestätigungsseite). Mit Konto wird das Guthaben automatisch hinterlegt.</li>
                <li>Bei jeder Analyse kannst du nach der kostenlosen Einschätzung den Code einlösen, statt einzeln zu bezahlen.</li>
              </ol>
              <p className="text-sm text-muted">
                Zum Verschenken: „Als Geschenk“ wählen – du bekommst eine Geschenkkarte als PDF mit deiner Nachricht.{" "}
                <Link href="/gutschein/" className="text-violet-soft underline underline-offset-4">Mehr zum Gutschein</Link>
              </p>
              <GiftBuy product={product.slug} priceLabel={euro(product.priceCents)} askEmail={!user} defaultEmail={user?.email} initialGift={geschenk === "1"} />
              <p className="text-xs text-subtle">
                Mit dem Kauf akzeptierst du die <Link href="/agb/" className="underline">AGB</Link>. Hinweise zum Widerrufsrecht findest du in der{" "}
                <Link href="/widerruf/" className="underline">Widerrufsbelehrung</Link>.
              </p>
            </div>
          ) : (
            <Wizard productSlug={product.slug} productName={product.name} questions={product.questions} landing={lp ?? null} initialAnswers={initialAnswers} prefillNote={prefillNote} />
          )}
        </section>
      </div>

      {(topics.length > 0 || guides.length > 0) && (
        <section aria-labelledby="mehr-zum-thema" className="mt-20">
          <h2 id="mehr-zum-thema" className="text-2xl font-semibold">Mehr zum Thema</h2>
          <p className="mt-1 text-muted">Hintergründe und typische Situationen, bei denen {product.name} helfen kann.</p>
          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_2fr]">
            {topics.length > 0 && (
              <ul className="space-y-3">
                {topics.map((l) => (
                  <li key={l.topic}>
                    <Link href={`/${l.category}/${l.topic}/`} className="glass glass-hover flex items-center justify-between gap-3 p-5 text-sm">
                      <span>{l.h1}</span>
                      <Icon name="arrow" className="h-4 w-4 shrink-0 text-violet-soft" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {guides.length > 0 && (
              <ul className="grid gap-3 sm:grid-cols-2">
                {guides.map((g) => (
                  <li key={g.slug}>
                    <Link href={`/ratgeber/${g.slug}/`} className="glass glass-hover block h-full p-5">
                      <span className="eyebrow block">Ratgeber · {g.readingMinutes} Min.</span>
                      <span className="mt-2 block text-sm font-semibold leading-snug">{g.h1}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
