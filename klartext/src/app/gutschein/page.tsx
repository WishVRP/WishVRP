import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/ui/section";
import { euro } from "@/lib/format";
import { listProducts } from "@/lib/products";
import { compact, faqSchema, webPageSchema } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({
  title: "Gutschein verschenken: KI-Analysen von KLARTEXT",
  description: "Verschenke Klarheit: ein KLARTEXT-Gutschein für mehrere KI-Analysen nach Wahl – mit persönlicher Geschenkkarte als PDF. Einmalzahlung, kein Abo.",
  path: "/gutschein/",
});

export default async function GiftPage() {
  const bundle = (await listProducts({ kind: "bundle" }))[0];
  if (!bundle) notFound();
  const analyses = await listProducts({ kind: "analysis" });
  const faq = [
    { q: "Was genau verschenke ich?", a: `Einen Code für ${bundle.bundleCredits} vollständige Analysen nach Wahl – zum Beispiel Beziehungs-Check, Persönlichkeits-Check oder Glow-up-Plan. Der Code ist 12 Monate gültig.` },
    { q: "Wie bekommt die beschenkte Person den Gutschein?", a: "Du erhältst nach dem Kauf eine Geschenkkarte als PDF mit Code und deiner Nachricht – zum Ausdrucken oder Weiterleiten. Wir schreiben die beschenkte Person nicht selbst an." },
    { q: "Muss die beschenkte Person ein Konto anlegen?", a: "Nein. Sie startet eine Analyse, beantwortet die Fragen und löst den Code nach der kostenlosen Einschätzung ein." },
    { q: "Ist das ein Abo?", a: "Nein. Es ist eine einmalige Zahlung ohne Verlängerung." },
  ];
  return (
    <>
      <JsonLd data={compact([webPageSchema({ name: "KLARTEXT-Gutschein verschenken", description: String(metadata.description), path: "/gutschein/" }), faqSchema(faq)])} />
      <PageHero
        crumbs={[{ name: "Gutschein", path: "/gutschein/" }]}
        eyebrow="Gutschein"
        title="Verschenke einen zweiten Blick."
        text="Für Menschen, die gerade viel im Kopf haben: ein Gutschein für persönliche KI-Analysen – mit einer Geschenkkarte, die du selbst gestaltest."
      />
      <div className="container-x max-w-4xl space-y-10">
        <section className="glass grid gap-8 p-7 sm:p-10 md:grid-cols-[1.4fr_1fr] md:items-center">
          <div>
            <h2 className="text-2xl font-semibold">{bundle.name} als Geschenk</h2>
            <ul className="mt-4 space-y-2 text-muted">
              {[`${bundle.bundleCredits} vollständige Analysen nach Wahl`, "Geschenkkarte als PDF mit persönlicher Nachricht", "12 Monate gültig, kein Abo", "Kein Konto nötig – weder für dich noch für die beschenkte Person"].map((x) => (
                <li key={x} className="flex gap-2"><Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-ok" />{x}</li>
              ))}
            </ul>
          </div>
          <div className="text-center md:text-right">
            <p className="font-display text-5xl font-semibold">{euro(bundle.priceCents)}</p>
            <p className="mt-1 text-sm text-subtle">Endpreis · Einmalzahlung</p>
            <Link href={`/analysen/${bundle.slug}/?geschenk=1`} className="btn-primary mt-5">Gutschein gestalten</Link>
          </div>
        </section>

        <section aria-labelledby="ablauf">
          <h2 id="ablauf" className="mb-4 text-2xl font-semibold">So funktioniert’s</h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {["Name und persönliche Nachricht eintragen und sicher bezahlen.", "Geschenkkarte als PDF herunterladen – ausdrucken oder weiterleiten.", "Die beschenkte Person wählt ihre Analysen und löst den Code ein."].map((t, i) => (
              <li key={t} className="glass p-6">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-cta-gradient text-sm font-bold text-white">{i + 1}</span>
                <p className="mt-3 text-muted">{t}</p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="einloesbar">
          <h2 id="einloesbar" className="mb-4 text-2xl font-semibold">Einlösbar für</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {analyses.filter((p) => bundle.bundleProductSlugs?.includes(p.slug)).map((p) => (
              <li key={p.slug}>
                <Link href={`/analysen/${p.slug}/`} className="glass glass-hover block p-5">
                  <span className="font-semibold">{p.name}</span> <span className="text-subtle">· {p.germanName}</span>
                  <span className="mt-1 block text-sm text-muted">{p.tagline}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="gutschein-faq">
          <h2 id="gutschein-faq" className="mb-4 text-2xl font-semibold">Häufige Fragen</h2>
          <div className="space-y-3">
            {faq.map((f) => (
              <details key={f.q} className="glass group p-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {f.q} <span className="text-violet-soft transition group-open:rotate-45" aria-hidden>+</span>
                </summary>
                <p className="mt-3 leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
