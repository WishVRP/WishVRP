import Link from "next/link";
import { ToolPage } from "@/components/tools/page-frame";
import { BriefingTool } from "@/components/tools/briefing";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/tools/seo-briefing/");
export default function Page() {
  return (
    <ToolPage path="/tools/seo-briefing/" title="Briefing für eine neue Seite" intro="Acht Fragen, ein fertiges Briefing. Für Sie selbst, Ihre Agentur oder Ihre Texterin." next={["/wissen/suchintention-erkennen/", "/wissen/keyword-recherche-kleine-unternehmen/", "/wissen/lokale-leistungsseiten/"]} tool={<BriefingTool />}>
      <h2>Wann ein Briefing hilft</h2><p>Immer dann, wenn eine Seite eine klare Aufgabe haben soll. Das Briefing zwingt zu einer Entscheidung: für wen, welche Frage, welcher nächste Schritt.</p><h2>Ein Tipp für die drei Fragen</h2><p>Nehmen Sie Fragen aus echten Gesprächen. Blättern Sie durch die letzten zehn E-Mails oder fragen Sie, wer bei Ihnen ans Telefon geht. Diese Formulierungen sind meist näher an der Suche als Fachbegriffe.</p><p>Der Titel im Briefing ist ein Entwurf. Prüfen Sie ihn in der <Link href="/tools/snippet-vorschau/">Snippet-Vorschau</Link>.</p>
    </ToolPage>
  );
}
