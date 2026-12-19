import Link from "next/link";
import { Missing } from "@/components/ui/missing";
import { PageHero } from "@/components/ui/section";
import { JsonLd } from "@/components/json-ld";
import { webPageSchema } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Über uns – Warum es KLARTEXT gibt | KLARTEXT",
  description: "Warum es KLARTEXT gibt: Persönliche Fragen besser verstehen – ehrlich, günstig, ohne Abo und ohne künstliche Dramatik. Unsere Grundsätze im Überblick.",
  path: "/ueber-uns/",
});

export default function AboutPage() {
  return (
    <>
      <JsonLd data={webPageSchema({ name: String(metadata.title), description: String(metadata.description), path: "/ueber-uns/", type: "AboutPage" })} />
      <PageHero crumbs={[{ name: "Über uns", path: "/ueber-uns/" }]} eyebrow="Über uns" title="Klarheit sollte nicht kompliziert sein." />
      <div className="container-x max-w-3xl prose-kt text-lg">
        <p>
          Jeder kennt diese Fragen, die nachts im Kopf kreisen: Wie hat er das gemeint? Warum passiert mir das immer wieder? Wohin will ich eigentlich?
          Oft hilft schon ein zweiter Blick – eine andere Perspektive, ein geordneter Gedanke, ein konkreter nächster Schritt.
        </p>
        <p>
          KLARTEXT nutzt künstliche Intelligenz, um genau diesen zweiten Blick schnell, günstig und jederzeit möglich zu machen. Nicht als Ersatz für
          Freundinnen, Freunde, Beratung oder Therapie – sondern als Ergänzung, wenn du gerade einfach Klarheit brauchst.
        </p>
        <h2>Unsere Grundsätze</h2>
        <ul>
          <li><strong>Ehrlichkeit vor Effekt.</strong> Keine erfundenen Ergebnisse, keine Fake-Knappheit, keine Angstmache.</li>
          <li><strong>Mehrere Perspektiven.</strong> Wir zeigen Möglichkeiten statt vermeintlicher Gewissheiten.</li>
          <li><strong>Faire Preise.</strong> Kostenlose Vorschau, kleine Einmalbeträge, kein Abo.</li>
          <li><strong>Datensparsamkeit.</strong> Verschlüsselung, kurze Löschfristen und Löschung auf Knopfdruck.</li>
        </ul>
        <h2>Wer hinter KLARTEXT steht</h2>
        <p>
          <Missing>Angaben zum Team / Betreiber, Gründungsgeschichte – vom Betreiber zu liefern, nichts erfinden</Missing>
        </p>
        <h2>Weiterlesen</h2>
        <ul>
          <li><Link href="/fakten/">KLARTEXT auf einen Blick</Link> – Preise, KI, Datenschutz in Kürze</li>
          <li><Link href="/so-funktioniert-es/">So funktioniert eine Analyse</Link></li>
          <li><Link href="/analysen/">Alle Analysen im Überblick</Link></li>
          <li><Link href="/ratgeber/">Ratgeber zu Beziehung, Persönlichkeit und Zielen</Link></li>
        </ul>
        <p>
          Fragen oder Feedback? Die Kontaktdaten findest du im <Link href="/impressum/">Impressum</Link>.
        </p>
      </div>
    </>
  );
}
