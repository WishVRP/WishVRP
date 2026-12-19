import Link from "next/link";
import { LegalDraftNotice } from "@/components/ui/missing";
import { PageHero } from "@/components/ui/section";
import { JsonLd } from "@/components/json-ld";
import { webPageSchema } from "@/lib/schema";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Hinweise zur KI-Verarbeitung | KLARTEXT", description: "Transparenz bei KLARTEXT: Welche KI unsere Analysen erstellt, was sie kann, wo ihre Grenzen liegen und wie deine Eingaben verarbeitet und gelöscht werden.", path: "/ki-hinweise/" });

export default function AiNoticePage() {
  return (
    <>
      <JsonLd data={webPageSchema({ name: String(metadata.title), description: String(metadata.description), path: "/ki-hinweise/", type: "WebPage" })} />
      <PageHero crumbs={[{ name: "Hinweise zur KI", path: "/ki-hinweise/" }]} title="Hinweise zur KI-Verarbeitung" text="Damit du genau weißt, woher deine Analyse kommt." />
      <div className="container-x max-w-3xl prose-kt">
        <LegalDraftNotice />
        <h2>KLARTEXT nutzt künstliche Intelligenz</h2>
        <p>
          Alle Einschätzungen und Berichte werden automatisch von einem großen Sprachmodell (KI) des Anbieters Anthropic erstellt. Kein Mensch liest
          oder schreibt deine Analyse. KLARTEXT gibt der KI Vorgaben: Sie soll ehrlich sein, mehrere Perspektiven zeigen, nichts erfinden, Unsicherheiten
          benennen und keine Diagnosen stellen.
        </p>
        <h2>Grenzen</h2>
        <ul>
          <li>Die KI kennt nur deine Angaben und damit immer nur eine Perspektive.</li>
          <li>Sie kann Fehler machen, Dinge falsch gewichten oder missverstehen.</li>
          <li>Sie ersetzt keine psychologische, medizinische, rechtliche oder finanzielle Beratung.</li>
          <li>Bei Hinweisen auf eine akute Gefahr weist sie auf Hilfsangebote hin – sie kann aber keine Hilfe leisten. Im Notfall: 112.</li>
        </ul>
        <h2>Was mit deinen Eingaben passiert</h2>
        <ul>
          <li>Deine Antworten werden verschlüsselt gespeichert und zur Auswertung an die Schnittstelle des KI-Anbieters übermittelt.</li>
          <li>Teile möglichst keine Namen, Telefonnummern, Adressen oder Daten Dritter, die nicht nötig sind.</li>
          <li>Nicht gekaufte Analysen werden nach 72 Stunden gelöscht, Eingaben gekaufter Analysen nach Erstellung des Berichts.</li>
          <li>Du kannst jede Analyse jederzeit selbst löschen.</li>
        </ul>
        <h2>Ab 18</h2>
        <p>Die Analysen richten sich an Erwachsene.</p>
        <h2>Mehr erfahren</h2>
        <ul>
          <li><Link href="/so-funktioniert-es/">So funktioniert eine Analyse – Schritt für Schritt</Link></li>
          <li><Link href="/faq/">Häufige Fragen zu Preisen, Daten und KI</Link></li>
          <li><Link href="/fakten/">KLARTEXT auf einen Blick</Link></li>
          <li><Link href="/datenschutz/">Datenschutzerklärung</Link></li>
        </ul>
      </div>
    </>
  );
}
