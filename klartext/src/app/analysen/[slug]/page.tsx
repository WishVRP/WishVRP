import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BuyButton } from "@/components/analysis/buy-button";
import { Wizard } from "@/components/analysis/wizard";
import { Icon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { ProductIcon } from "@/components/ui/product-card";
import { getCurrentUser } from "@/lib/auth";
import { euro } from "@/lib/format";
import { getProduct } from "@/lib/products";
import { pageMeta, siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ lp?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) return {};
  const desc = `${p.tagline} Kostenlose Ersteinschätzung, vollständige Analyse für ${euro(p.priceCents)} als Einmalzahlung.`;
  return pageMeta({ title: `${p.name} – ${p.germanName} | KLARTEXT`, description: desc.slice(0, 160), path: `/analysen/${p.slug}/` });
}

export default async function ProductPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { lp } = await searchParams;
  const product = await getProduct(slug);
  if (!product) notFound();
  const user = await getCurrentUser();
  const isBundle = product.kind === "bundle";

  return (
    <div className="container-x pt-28 sm:pt-36">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: `${product.name} (${product.germanName})`,
          description: product.description,
          brand: { "@type": "Brand", name: "KLARTEXT" },
          offers: { "@type": "Offer", price: (product.priceCents / 100).toFixed(2), priceCurrency: "EUR", availability: "https://schema.org/InStock", url: `${siteUrl()}/analysen/${product.slug}/` },
        }}
      />
      <nav aria-label="Brotkrumen" className="mb-8 text-sm text-subtle">
        <Link href="/analysen/" className="hover:text-fg">Alle Analysen</Link> <span aria-hidden>/</span> <span className="text-muted">{product.name}</span>
      </nav>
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
              <BuyButton label={`Paket kaufen – ${euro(product.priceCents)}`} product={product.slug} askEmail={!user} defaultEmail={user?.email} />
              <p className="text-xs text-subtle">
                Mit dem Kauf akzeptierst du die <Link href="/agb/" className="underline">AGB</Link>. Hinweise zum Widerrufsrecht findest du in der{" "}
                <Link href="/widerruf/" className="underline">Widerrufsbelehrung</Link>.
              </p>
            </div>
          ) : (
            <Wizard productSlug={product.slug} productName={product.name} questions={product.questions} landing={lp ?? null} />
          )}
        </section>
      </div>
    </div>
  );
}
