import Link from "next/link";
import { ToolPage } from "@/components/tools/page-frame";
import { JsonLdTool } from "@/components/tools/jsonld";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/tools/json-ld-pruefer/");
export default function Page() {
  return (
    <ToolPage path="/tools/json-ld-pruefer/" title="JSON-LD prüfen" intro="Code einfügen, Fehlerstelle sehen. Der Code bleibt in Ihrem Browser." next={["/wissen/strukturierte-daten/", "/seo-check/", "/wissen/zitierfaehige-antworten/"]} tool={<JsonLdTool />}>
      <h2>Was geprüft wird</h2><ul><li>Ist der Code gültiges JSON? Wenn nicht: In welcher Zeile liegt der Fehler?</li><li>Sind Kontext und Typ angegeben?</li><li>Fehlen Grundangaben bei häufigen Typen, zum Beispiel die Adresse eines Betriebs?</li></ul><h2>Was nicht geprüft wird</h2><p>Das Werkzeug kennt nicht alle Typen von schema.org und nicht die Bedingungen für besondere Darstellungen bei Google. Dafür gibt es den <a href="https://search.google.com/test/rich-results">Test für Rich-Suchergebnisse</a> und den <a href="https://validator.schema.org/">Validator von schema.org</a>. Beide senden Ihren Code an den jeweiligen Anbieter.</p><p>Strukturierte Daten sollen nur wiederholen, was auf der Seite sichtbar ist. <Link href="/wissen/strukturierte-daten/">Mehr dazu</Link></p>
    </ToolPage>
  );
}
