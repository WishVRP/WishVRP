import Link from "next/link";
import { Globe } from "@/components/globe";
import { Icon } from "@/components/icons";
import { ProductCard } from "@/components/ui/product-card";
import { SectionHeading } from "@/components/ui/section";
import { listProducts } from "@/lib/products";
import { JsonLd } from "@/components/json-ld";
import { webPageSchema } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";
import { euro } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = pageMeta({
  title: "KLARTEXT – Manchmal brauchst du einfach Klartext",
  description:
    "Beziehung, Nachrichten, Persönlichkeit, Stil, Lebensziele: KLARTEXT ordnet deine Situation per KI ein. Kostenlose Einschätzung, faire Einmalpreise, kein Abo.",
  path: "/",
});

const TRUST = [
  { icon: "brain", text: "Persönliche KI-Auswertungen" },
  { icon: "euro", text: "Transparente Einmalzahlungen" },
  { icon: "clock", text: "Ergebnisse innerhalb weniger Minuten" },
  { icon: "shield", text: "Datenschutzorientierte Verarbeitung" },
];

const TOPICS = [
  {
    icon: "message",
    title: "Du verstehst seine Nachrichten nicht mehr?",
    text: "Kurze Antworten, kein Emoji, ein „ok.“ mit Punkt. Finde heraus, wie eine Nachricht gemeint sein könnte – und was du antworten kannst.",
    href: "/analysen/message-decoder/",
    cta: "Nachricht verstehen",
  },
  {
    icon: "heart",
    title: "Irgendwas hat sich zwischen euch verändert?",
    text: "Weniger Nähe, mehr Streit, ein Gefühl, das du nicht greifen kannst. Ordne die Situation ein, bevor du dir das Schlimmste ausmalst.",
    href: "/analysen/relationship-check/",
    cta: "Beziehung einordnen",
  },
  {
    icon: "fingerprint",
    title: "Du möchtest dich selbst besser kennenlernen?",
    text: "Was gibt dir Energie? Wie reagierst du in Konflikten? Entdecke deine Stärken und blinden Flecken – nachvollziehbar statt Schublade.",
    href: "/analysen/personality-discovery/",
    cta: "Mich kennenlernen",
  },
  {
    icon: "sparkle",
    title: "Du möchtest deinen persönlichen Glow-up starten?",
    text: "Stil, Farben, Frisur, Pflege und Gewohnheiten – ein Plan, der zu dir, deinem Alltag und deinem Budget passt. Ohne Bewertung deines Körpers.",
    href: "/analysen/glowup-analyzer/",
    cta: "Glow-up starten",
  },
  {
    icon: "fingerprint",
    title: "Du gerätst immer wieder in dieselben Situationen?",
    text: "Andere Menschen, gleiches Gefühl. Wiederkehrende Muster zu erkennen, ist der erste Schritt, sie zu verändern.",
    href: "/persoenlichkeit/immer-wieder-dieselben-muster/",
    cta: "Muster erkennen",
  },
  {
    icon: "compass",
    title: "Du willst wissen, welche Ziele wirklich zu dir passen?",
    text: "Job, Geld, Beziehungen, Gewohnheiten – sortiere, was dir wichtig ist, und starte mit einem realistischen 30-Tage-Plan.",
    href: "/analysen/life-direction/",
    cta: "Richtung finden",
  },
  {
    icon: "flag",
    title: "Du fragst dich, ob das noch normal ist?",
    text: "Missverständnis oder Warnsignal? Eine faire Einordnung, die beide Seiten ernst nimmt – und dich, wenn du dich unsicher fühlst.",
    href: "/analysen/redflag-analyzer/",
    cta: "Fair einordnen",
  },
];

const STEPS = [
  { n: "01", title: "Analyse wählen", text: "Wähle das Thema, das dich gerade beschäftigt." },
  { n: "02", title: "Fragen beantworten", text: "In deinen Worten. Je konkreter, desto persönlicher." },
  { n: "03", title: "Kostenlose Einschätzung", text: "Eine erste Erkenntnis, kurz zusammengefasst – sofort." },
  { n: "04", title: "Vollständig freischalten", text: "Nur wenn du willst. Einmalzahlung, Preis vorher sichtbar." },
];

export default async function Home() {
  const products = await listProducts();
  const analyses = products.filter((p) => p.kind === "analysis");
  const bundle = products.find((p) => p.kind === "bundle");
  const minPrice = analyses.length ? Math.min(...analyses.map((p) => p.priceCents)) : 0;

  return (
    <>
      <JsonLd data={webPageSchema({ name: String(metadata.title), description: String(metadata.description), path: "/", type: "WebPage" })} />
      {/* HERO */}
      <section className="relative flex min-h-[100svh] items-center overflow-hidden pt-24 pb-16">
        <Globe />
        <div className="container-x relative z-10 text-center">
          <p className="chip mx-auto mb-7 animate-fade-up">
            <span className="h-1.5 w-1.5 rounded-full bg-pink shadow-[0_0_10px_#e76bce]" /> Persönliche Einschätzungen durch künstliche Intelligenz
          </p>
          <h1 className="mx-auto max-w-4xl text-5xl font-semibold leading-[1.05] sm:text-6xl lg:text-7xl">
            Manchmal brauchst du einfach <span className="text-gradient">KLARTEXT.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted sm:text-xl">
            Finde heraus, was hinter deinen Fragen steckt. Entdecke neue Perspektiven, verstehe Situationen besser und erhalte persönliche
            Einschätzungen durch künstliche Intelligenz.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row animate-fade-up">
            <Link href="/analysen/" className="btn-primary px-8 py-4 text-base">
              Jetzt Analyse starten <Icon name="arrow" className="h-4 w-4" />
            </Link>
            <Link href="#analysen" className="btn-secondary px-8 py-4 text-base">
              Unsere Analysen entdecken
            </Link>
          </div>
          <ul className="mx-auto mt-14 grid max-w-4xl grid-cols-2 gap-3 text-left sm:grid-cols-4">
            {TRUST.map((t) => (
              <li key={t.text} className="glass flex items-center gap-3 rounded-2xl px-4 py-3 text-xs text-muted sm:text-sm">
                <Icon name={t.icon} className="h-5 w-5 shrink-0 text-violet-soft" />
                {t.text}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* THEMEN */}
      <section className="container-x py-20" aria-labelledby="themen">
        <SectionHeading
          eyebrow="Dein Thema"
          title={<span id="themen">Was beschäftigt dich gerade?</span>}
          text="Manche Fragen lassen einen nicht los. Wähle die, die gerade am lautesten ist."
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TOPICS.map((t, i) => (
            <Link key={t.title} href={t.href} className={`glass glass-hover group flex flex-col p-7 ${i === 0 || i === TOPICS.length - 1 ? "lg:col-span-2" : ""}`}>
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-violet/30 to-pink/10 text-violet-soft">
                <Icon name={t.icon} />
              </span>
              <h3 className="mt-5 text-xl font-semibold leading-snug">{t.title}</h3>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{t.text}</p>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-violet-soft transition-all group-hover:gap-2.5">
                {t.cta} <Icon name="arrow" className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ANALYSEN */}
      <section id="analysen" className="container-x scroll-mt-24 py-20">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Analysen"
            title="Sechs Analysen. Eine ehrliche Engine."
            text={`Jede Analyse startet mit einer kostenlosen Einschätzung. Die vollständige Auswertung gibt es ab ${euro(minPrice)} – als Einmalzahlung, ohne Abo.`}
          />
          <Link href="/analysen/" className="btn-secondary self-start md:self-auto">Alle Analysen</Link>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {analyses.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
        {bundle && (
          <div className="glass mt-6 flex flex-col items-start justify-between gap-5 p-7 md:flex-row md:items-center">
            <div>
              <p className="eyebrow mb-2">Analysepaket</p>
              <h3 className="text-2xl font-semibold">{bundle.name}</h3>
              <p className="mt-2 max-w-xl text-muted">{bundle.tagline}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href={`/analysen/${bundle.slug}/`} className="btn-primary">
                {euro(bundle.priceCents)} – Paket ansehen
              </Link>
              <Link href="/gutschein/" className="btn-secondary">Als Gutschein verschenken</Link>
            </div>
          </div>
        )}
      </section>

      {/* SO FUNKTIONIERT ES */}
      <section className="container-x py-20">
        <SectionHeading eyebrow="So funktioniert es" title="In wenigen Minuten zu mehr Klarheit" center />
        <ol className="mt-14 grid gap-5 md:grid-cols-4">
          {STEPS.map((s) => (
            <li key={s.n} className="glass relative p-6">
              <span className="font-display text-4xl font-bold text-gradient">{s.n}</span>
              <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* VERSPRECHEN */}
      <section className="container-x py-20">
        <div className="glass grid gap-10 p-8 sm:p-12 lg:grid-cols-2">
          <div>
            <p className="eyebrow mb-3">Unser Anspruch</p>
            <h2 className="text-3xl font-semibold sm:text-4xl">Ehrlich statt reißerisch.</h2>
            <p className="mt-4 leading-relaxed text-muted">
              KLARTEXT liest keine Gedanken und stellt keine Diagnosen. Unsere KI ordnet ein, was du beschreibst, zeigt mehrere Perspektiven und
              sagt offen, wo sie unsicher ist. Das ist manchmal weniger spektakulär – aber hilfreicher.
            </p>
            <p className="mt-4 text-sm text-muted">
              Mehr dazu: <Link href="/ueber-uns/" className="text-violet-soft underline underline-offset-4">Warum es KLARTEXT gibt</Link> ·{" "}
              <Link href="/ki-hinweise/" className="text-violet-soft underline underline-offset-4">Wie die KI arbeitet</Link> ·{" "}
              <Link href="/fakten/" className="text-violet-soft underline underline-offset-4">KLARTEXT auf einen Blick</Link>
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {[
              "Keine Fake-Countdowns, keine erfundenen Nutzerzahlen",
              "Preis immer vor dem Kauf sichtbar",
              "Kein Abo, keine versteckten Kosten",
              "Mehrere Perspektiven statt einer „Wahrheit“",
              "Eingaben verschlüsselt, mit klaren Löschfristen",
              "Kein Ersatz für Therapie oder Beratung",
            ].map((x) => (
              <li key={x} className="flex items-start gap-3 rounded-2xl border border-line bg-white/[0.02] p-4 text-sm text-muted">
                <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-ok" /> {x}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="container-x py-20 text-center">
        <h2 className="mx-auto max-w-2xl text-4xl font-semibold sm:text-5xl">
          Welche Frage geht dir <span className="text-gradient">nicht aus dem Kopf?</span>
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-muted">Starte mit einer kostenlosen Einschätzung. Ohne Konto, ohne Abo.</p>
        <Link href="/analysen/" className="btn-primary mt-9 px-8 py-4 text-base">
          Jetzt Analyse starten <Icon name="arrow" className="h-4 w-4" />
        </Link>
      </section>
    </>
  );
}
