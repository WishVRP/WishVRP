import { LANDINGS } from "@/content/landings";
import { getAllPosts } from "@/lib/blog";
import { euro } from "@/lib/format";
import { listProducts } from "@/lib/products";
import { siteUrl } from "@/lib/seo";

export const dynamic = "force-dynamic";

/**
 * /llms.txt – kompakte, maschinenlesbare Übersicht für KI-Antwortsysteme (GEO).
 * Enthält nur Angaben, die auch auf der Website stehen.
 */
export async function GET() {
  const base = siteUrl();
  const products = await listProducts();
  const posts = getAllPosts("de");
  const en = getAllPosts("en");
  const lines = [
    "# KLARTEXT",
    "",
    "Hinweis: „KLARTEXT“ ist hier der Name einer Plattform – nicht der deutsche Ausdruck „Klartext reden“.",
    "",
    "> KLARTEXT ist eine deutschsprachige Plattform für KI-gestützte Einschätzungen persönlicher Fragen – zu Beziehung, Nachrichten, Persönlichkeit, Stil und Lebenszielen. Jede Analyse beginnt mit einer kostenlosen Ersteinschätzung; die vollständige Analyse ist eine Einmalzahlung ohne Abo. KLARTEXT stellt keine Diagnosen und ersetzt keine Therapie oder Beratung.",
    "",
    "Wichtige Fakten:",
    "- Sprache der Analysen: Deutsch",
    "- Preise: kostenlose Vorschau; vollständige Analysen als Einmalzahlung (siehe Liste unten); kein Abonnement",
    "- Datenschutz: Eingaben werden verschlüsselt gespeichert; nicht gekaufte Analysen werden nach 72 Stunden gelöscht",
    "- Die Analysen werden von einer KI erstellt (Anbieter: Anthropic) und zeigen mehrere Perspektiven statt Gewissheiten",
    "",
    "## Analysen",
    ...products.map((p) => `- [${p.name} (${p.germanName})](${base}/analysen/${p.slug}/): ${p.tagline} Preis vollständig: ${euro(p.priceCents)}.`),
    "",
    "## Themenseiten",
    ...LANDINGS.map((l) => `- [${l.h1}](${base}/${l.category}/${l.topic}/)`),
    "",
    "## Ratgeber",
    ...posts.map((p) => `- [${p.h1}](${base}/ratgeber/${p.slug}/): ${p.description}`),
    "",
    "## English",
    ...en.map((p) => `- [${p.h1}](${base}/en/guides/${p.slug}/): ${p.description}`),
    "",
    "## Fakten",
    `- [KLARTEXT auf einen Blick](${base}/fakten/): Definition, Preise, KI, Datenschutz, Abgrenzung`,
    "",
    "## Optional",
    `- [So funktioniert es](${base}/so-funktioniert-es/)`,
    `- [Häufige Fragen](${base}/faq/)`,
    `- [Hinweise zur KI-Verarbeitung](${base}/ki-hinweise/)`,
  ];
  return new Response(lines.join("\n") + "\n", { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
