import Link from "next/link";
import { LANDINGS } from "@/content/landings";
import { ProductCard } from "@/components/ui/product-card";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/ui/section";
import { itemListSchema } from "@/lib/schema";
import { listCategories, listProducts } from "@/lib/products";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({
  title: "Alle Analysen – Beziehung, Nachrichten, Persönlichkeit | KLARTEXT",
  description:
    "Alle KLARTEXT-Analysen: Beziehungs-Check, Message Decoder, Glow-up, Persönlichkeit, Life-Check und Red-Flag-Check. Vorschau gratis, faire Einmalpreise.",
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
      <JsonLd data={itemListSchema("KLARTEXT Analysen", products.map((p) => ({ name: p.name, path: `/analysen/${p.slug}/` })))} />
      <PageHero
        crumbs={[{ name: "Alle Analysen", path: "/analysen/" }]}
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
            <p className="mt-1 text-muted">
              Mehrere vollständige Analysen zum Paketpreis – ebenfalls ohne Abo. Auch als{" "}
              <Link href="/gutschein/" className="text-violet-soft underline underline-offset-4">Gutschein mit Geschenkkarte</Link> erhältlich.
            </p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {bundles.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
        <section aria-labelledby="situationen">
          <h2 id="situationen" className="text-2xl font-semibold">Typische Situationen</h2>
          <p className="mt-1 text-muted">Du erkennst dich in einer dieser Fragen wieder? Hier findest du die passende Analyse.</p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {LANDINGS.map((l) => (
              <li key={l.topic}>
                <Link href={`/${l.category}/${l.topic}/`} className="glass glass-hover block h-full p-5 text-sm font-medium">{l.title.replace(/ \| KLARTEXT$/, "")}</Link>
              </li>
            ))}
          </ul>
        </section>
        <p className="text-sm text-subtle">
          Unsicher, welche Analyse passt? Lies <Link href="/so-funktioniert-es/" className="text-violet-soft underline underline-offset-4">So funktioniert es</Link> oder die{" "}
          <Link href="/faq/" className="text-violet-soft underline underline-offset-4">häufigen Fragen</Link>.
        </p>
      </div>
    </>
  );
}
