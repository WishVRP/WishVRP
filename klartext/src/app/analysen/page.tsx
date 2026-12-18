import Link from "next/link";
import { ProductCard } from "@/components/ui/product-card";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/ui/section";
import { breadcrumbSchema, itemListSchema } from "@/lib/schema";
import { listCategories, listProducts } from "@/lib/products";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({
  title: "Alle Analysen – Beziehung, Nachrichten, Persönlichkeit | KLARTEXT",
  description:
    "Alle KLARTEXT-Analysen im Überblick: Beziehungs-Check, Message Decoder, Glow-up, Persönlichkeit, Life-Check und Red-Flag-Check. Kostenlose Vorschau, faire Einmalpreise.",
  path: "/analysen/",
});

export default async function AnalysesPage() {
  const [products, categories] = await Promise.all([listProducts(), listCategories()]);
  const analyses = products.filter((p) => p.kind === "analysis");
  const bundles = products.filter((p) => p.kind === "bundle");
  const groups = categories
    .map((c) => ({ ...c, items: analyses.filter((p) => p.categoryId === c.id) }))
    .filter((g) => g.items.length);
  const uncategorized = analyses.filter((p) => !groups.some((g) => g.id === p.categoryId));

  return (
    <>
      <JsonLd data={[itemListSchema("KLARTEXT Analysen", products.map((p) => ({ name: p.name, path: `/analysen/${p.slug}/` }))), breadcrumbSchema([{ name: "Alle Analysen", path: "/analysen/" }])]} />
      <PageHero
        eyebrow="Alle Analysen"
        title="Welche Frage möchtest du klären?"
        text="Jede Analyse beginnt mit einer kostenlosen Ersteinschätzung. Den Preis für die vollständige Auswertung siehst du immer vorher – Einmalzahlung, kein Abo."
      />
      <div className="container-x space-y-16">
        {groups.map((g) => (
          <section key={g.id} aria-labelledby={`cat-${g.slug}`}>
            <h2 id={`cat-${g.slug}`} className="text-2xl font-semibold">{g.name}</h2>
            <p className="mt-1 text-muted">{g.description}</p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {g.items.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        ))}
        {uncategorized.length > 0 && (
          <section>
            <h2 className="text-2xl font-semibold">Weitere Analysen</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {uncategorized.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
        {bundles.length > 0 && (
          <section>
            <h2 className="text-2xl font-semibold">Analysepakete</h2>
            <p className="mt-1 text-muted">Mehrere vollständige Analysen zum Paketpreis – ebenfalls ohne Abo.</p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {bundles.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
        <p className="text-sm text-subtle">
          Unsicher, welche Analyse passt? Lies <Link href="/so-funktioniert-es/" className="text-violet-soft underline underline-offset-4">So funktioniert es</Link> oder die{" "}
          <Link href="/faq/" className="text-violet-soft underline underline-offset-4">häufigen Fragen</Link>.
        </p>
      </div>
    </>
  );
}
