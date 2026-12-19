import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { Missing } from "@/components/ui/missing";
import { PageHero } from "@/components/ui/section";
import { euro } from "@/lib/format";
import { listProducts } from "@/lib/products";
import { RETENTION } from "@/lib/retention";
import { compact, faqSchema, webPageSchema } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({
  title: "KLARTEXT auf einen Blick: Fakten, Preise, Datenschutz",
  description: "Was ist KLARTEXT? Alle Fakten auf einen Blick: Analysen, Preise, Funktionsweise der KI, Datenschutz, Löschfristen und was KLARTEXT bewusst nicht ist.",
  path: "/fakten/",
});

/**
 * Faktenblatt für Menschen, Presse und KI-Antwortsysteme (GEO/AEO): kurze, eindeutige, belegbare Aussagen.
 * Alle Werte kommen aus Datenbank bzw. Konfiguration – nichts ist hart codiert oder erfunden.
 */
export default async function FactsPage() {
  const products = await listProducts();
  const analyses = products.filter((p) => p.kind === "analysis");
  const bundles = products.filter((p) => p.kind === "bundle");
  const prices = analyses.map((p) => p.priceCents);
  const min = prices.length ? Math.min(...prices) : 0;
  const max = prices.length ? Math.max(...prices) : 0;

  const faq = [
    {
      q: "Was ist KLARTEXT?",
      a: "KLARTEXT ist eine deutschsprachige Online-Plattform, auf der eine künstliche Intelligenz persönliche Situationen einordnet – zu Beziehung, Nachrichten, Persönlichkeit, Stil und Lebenszielen. Jede Analyse beginnt mit einer kostenlosen Ersteinschätzung.",
    },
    {
      q: "Was kostet KLARTEXT?",
      a: `Die Ersteinschätzung ist kostenlos. Vollständige Analysen kosten zwischen ${euro(min)} und ${euro(max)} als Einmalzahlung${bundles[0] ? `, ein Analysepaket ${euro(bundles[0].priceCents)}` : ""}. Es gibt kein Abonnement.`,
    },
    {
      q: "Wie funktioniert die KI bei KLARTEXT?",
      a: "Ein großes Sprachmodell des Anbieters Anthropic wertet die Antworten auf einen Fragebogen aus. Es zeigt mehrere mögliche Erklärungen, benennt Unsicherheiten und schlägt konkrete Schritte vor. Kein Mensch liest die Eingaben.",
    },
    {
      q: "Ist KLARTEXT eine Therapie oder psychologische Beratung?",
      a: "Nein. KLARTEXT stellt keine Diagnosen und ersetzt keine Therapie, Beratung oder ärztliche Behandlung. Bei akuten Krisen verweist die Plattform auf Hilfsangebote wie die Telefonseelsorge.",
    },
    {
      q: "Was passiert mit meinen Daten?",
      a: `Eingaben werden verschlüsselt gespeichert und nur für die eigene Analyse verwendet. Nicht gekaufte Analysen werden nach ${RETENTION.unpaidHours} Stunden gelöscht, Eingaben gekaufter Analysen nach Erstellung des Berichts. Jede Analyse kann jederzeit selbst gelöscht werden.`,
    },
  ];

  return (
    <>
      <JsonLd data={compact([webPageSchema({ name: "KLARTEXT auf einen Blick", description: String(metadata.description), path: "/fakten/", type: "AboutPage" }), faqSchema(faq)])} />
      <PageHero
        crumbs={[{ name: "Fakten", path: "/fakten/" }]}
        eyebrow="Fakten"
        title="KLARTEXT auf einen Blick"
        text="Kurz, belegbar und ohne Werbesprache – für alle, die schnell verstehen wollen, was KLARTEXT ist und was nicht."
      />
      <div className="container-x max-w-4xl space-y-10">
        <section className="glass p-7 sm:p-9" aria-labelledby="definition">
          <h2 id="definition" className="text-2xl font-semibold">Definition</h2>
          <p className="mt-4 text-lg leading-relaxed">
            <strong>KLARTEXT</strong> ist eine deutschsprachige Online-Plattform für KI-gestützte Einschätzungen persönlicher Fragen. Nutzerinnen und
            Nutzer beantworten einen Fragebogen, erhalten eine kostenlose Ersteinschätzung und können eine ausführliche Analyse per Einmalzahlung
            freischalten.
          </p>
          <p className="mt-3 text-sm text-subtle">Nicht zu verwechseln mit dem Ausdruck „Klartext reden“.</p>
        </section>

        <section aria-labelledby="eckdaten">
          <h2 id="eckdaten" className="mb-4 text-2xl font-semibold">Eckdaten</h2>
          <div className="glass overflow-x-auto p-2">
            <table className="table-kt text-base">
              <tbody>
                <tr><th scope="row">Angebot</th><td>{analyses.length} KI-Analysen{bundles.length ? ` und ${bundles.length} Analysepaket` : ""}</td></tr>
                <tr><th scope="row">Themen</th><td>Beziehung, Nachrichten & Dating, Persönlichkeit, Stil & Selbstpflege, Lebensziele, Warnsignale</td></tr>
                <tr><th scope="row">Preise</th><td>Ersteinschätzung kostenlos · vollständige Analyse {euro(min)} bis {euro(max)} · Einmalzahlung, kein Abo</td></tr>
                <tr><th scope="row">Sprache</th><td>Analysen auf Deutsch; ausgewählte Ratgeber auch auf Englisch</td></tr>
                <tr><th scope="row">Konto</th><td>Optional – Kauf als Gast möglich</td></tr>
                <tr><th scope="row">KI</th><td>Großes Sprachmodell von Anthropic, mit festen Vorgaben (mehrere Perspektiven, keine Diagnosen, Unsicherheiten benennen)</td></tr>
                <tr><th scope="row">Zahlung</th><td>Über Stripe; KLARTEXT speichert keine Kartendaten</td></tr>
                <tr><th scope="row">Datenschutz</th><td>Verschlüsselte Speicherung, Löschung nicht gekaufter Analysen nach {RETENTION.unpaidHours} Stunden, Messung ohne Cookies</td></tr>
                <tr><th scope="row">Betreiber</th><td><Missing>Firmenname und Sitz (aus dem Impressum)</Missing></td></tr>
                <tr><th scope="row">Gegründet</th><td><Missing>Gründungsjahr</Missing></td></tr>
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="analysen">
          <h2 id="analysen" className="mb-4 text-2xl font-semibold">Die Analysen</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {products.map((p) => (
              <li key={p.id} className="glass p-5">
                <Link href={`/analysen/${p.slug}/`} className="font-semibold hover:text-violet-soft">{p.name}</Link>
                <span className="text-subtle"> · {p.germanName} · {euro(p.priceCents)}</span>
                <p className="mt-1 text-sm text-muted">{p.tagline}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="grid gap-6 md:grid-cols-2" aria-label="Abgrenzung">
          <div className="glass p-7">
            <h2 className="text-xl font-semibold">Was KLARTEXT ist</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-muted">
              <li>Eine strukturierte zweite Perspektive auf persönliche Fragen</li>
              <li>Mehrere mögliche Erklärungen statt einer „Wahrheit“</li>
              <li>Konkrete nächste Schritte und Formulierungshilfen</li>
              <li>Faire Einmalpreise mit kostenloser Vorschau</li>
            </ul>
          </div>
          <div className="glass p-7">
            <h2 className="text-xl font-semibold">Was KLARTEXT nicht ist</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-muted">
              <li>Keine Therapie, keine Diagnose, keine Rechts- oder Finanzberatung</li>
              <li>Kein Gedankenlesen – die KI kennt nur deine Angaben</li>
              <li>Kein „Score“ für Menschen oder Beziehungen</li>
              <li>Kein Abo, keine versteckten Kosten</li>
            </ul>
          </div>
        </section>

        <section aria-labelledby="fragen">
          <h2 id="fragen" className="mb-4 text-2xl font-semibold">Kurz beantwortet</h2>
          <dl className="space-y-4">
            {faq.map((f) => (
              <div key={f.q} className="glass p-6">
                <dt className="font-semibold">{f.q}</dt>
                <dd className="mt-2 leading-relaxed text-muted">{f.a}</dd>
              </div>
            ))}
          </dl>
        </section>

        <p className="text-sm text-subtle">
          Weitere Details: <Link href="/so-funktioniert-es/" className="text-violet-soft underline">So funktioniert es</Link> ·{" "}
          <Link href="/ki-hinweise/" className="text-violet-soft underline">Hinweise zur KI</Link> ·{" "}
          <Link href="/faq/" className="text-violet-soft underline">FAQ</Link> ·{" "}
          <Link href="/ueber-uns/" className="text-violet-soft underline">Warum es KLARTEXT gibt</Link>
        </p>
      </div>
    </>
  );
}
