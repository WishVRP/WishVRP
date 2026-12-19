import Link from "next/link";
import { Icon } from "@/components/icons";
import { PageHero } from "@/components/ui/section";
import { JsonLd } from "@/components/json-ld";
import { webPageSchema } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "So funktioniert KLARTEXT – von der Frage zur Analyse",
  description: "So funktioniert KLARTEXT: Analyse wählen, Fragen beantworten, kostenlose Ersteinschätzung erhalten und die Vollversion per Einmalzahlung freischalten.",
  path: "/so-funktioniert-es/",
});

const STEPS = [
  { t: "Du wählst eine Analyse", d: "Beziehung, Nachrichten, Persönlichkeit, Stil, Lebensziele oder Red Flags – jede Analyse hat einen eigenen Fragenkatalog und eigene Vorgaben für die KI." },
  { t: "Du beantwortest Fragen", d: "In deinen eigenen Worten. Du entscheidest, was du teilst. Namen und Kontaktdaten brauchst du nicht anzugeben." },
  { t: "Die KI erstellt eine kostenlose Ersteinschätzung", d: "Eine erste konkrete Erkenntnis, eine kurze Zusammenfassung und bereits erkennbare Muster – basierend ausschließlich auf deinen Angaben." },
  { t: "Du entscheidest, ob du mehr willst", d: "Wir zeigen dir genau, was die vollständige Analyse zusätzlich enthält und was sie kostet. Keine versteckten Kosten, kein Abo." },
  { t: "Sichere Zahlung, sofortige Freischaltung", d: "Die Zahlung läuft über Stripe. Sobald sie bestätigt ist, erstellt die KI deinen vollständigen Bericht – meist innerhalb von ein bis zwei Minuten." },
  { t: "Lesen, herunterladen, löschen", d: "Du kannst deinen Bericht online lesen, als PDF speichern und jederzeit selbst löschen. Nicht gekaufte Analysen löschen wir nach 72 Stunden automatisch." },
];

export default function HowPage() {
  return (
    <>
      <JsonLd data={webPageSchema({ name: String(metadata.title), description: String(metadata.description), path: "/so-funktioniert-es/", type: "WebPage" })} />
      <PageHero crumbs={[{ name: "So funktioniert es", path: "/so-funktioniert-es/" }]} eyebrow="So funktioniert es" title="Von deiner Frage zu mehr Klarheit" text="Transparent in sechs Schritten – und an keiner Stelle musst du etwas kaufen, um eine erste Antwort zu bekommen." />
      <div className="container-x max-w-4xl">
        <ol className="relative space-y-5 border-l border-line pl-8">
          {STEPS.map((s, i) => (
            <li key={s.t} className="glass relative p-6">
              <span className="absolute -left-[2.85rem] top-6 grid h-8 w-8 place-items-center rounded-full bg-cta-gradient text-sm font-bold">{i + 1}</span>
              <h2 className="text-xl font-semibold">{s.t}</h2>
              <p className="mt-2 leading-relaxed text-muted">{s.d}</p>
            </li>
          ))}
        </ol>
        <div className="glass mt-14 grid gap-8 p-8 md:grid-cols-2">
          <div>
            <h2 className="text-2xl font-semibold">Was die KI kann</h2>
            <ul className="mt-4 space-y-2 text-muted">
              {["Deine Situation strukturiert zusammenfassen", "Muster in deinen Beschreibungen erkennen", "Mehrere Erklärungen nebeneinanderstellen", "Konkrete Schritte und Formulierungen vorschlagen"].map((x) => (
                <li key={x} className="flex gap-2"><Icon name="check" className="mt-1 h-4 w-4 shrink-0 text-ok" />{x}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-2xl font-semibold">Was sie nicht kann</h2>
            <ul className="mt-4 space-y-2 text-muted">
              {["Gedanken oder Gefühle anderer Menschen kennen", "Diagnosen stellen oder Therapie ersetzen", "Mehr wissen, als du beschreibst", "Fehlerfrei sein – sie kann sich irren"].map((x) => (
                <li key={x} className="flex gap-2"><Icon name="close" className="mt-1 h-4 w-4 shrink-0 text-danger" />{x}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-12 text-center">
          <Link href="/analysen/" className="btn-primary">Analyse auswählen</Link>
          <p className="mt-6 text-sm text-muted">
            Noch Fragen? <Link href="/faq/" className="text-violet-soft underline underline-offset-4">Häufige Fragen</Link> ·{" "}
            <Link href="/ki-hinweise/" className="text-violet-soft underline underline-offset-4">Hinweise zur KI-Verarbeitung</Link> ·{" "}
            <Link href="/fakten/" className="text-violet-soft underline underline-offset-4">Alle Fakten auf einen Blick</Link> ·{" "}
            <Link href="/ueber-uns/" className="text-violet-soft underline underline-offset-4">Über uns</Link>
          </p>
        </div>
      </div>
    </>
  );
}
