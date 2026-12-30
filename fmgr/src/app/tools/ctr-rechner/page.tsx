import Link from "next/link";
import { ToolPage } from "@/components/tools/page-frame";
import { CtrTool } from "@/components/tools/ctr";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/tools/ctr-rechner/");
export default function Page() {
  return (
    <ToolPage path="/tools/ctr-rechner/" title="Klickrate vergleichen" intro="Warum sind die Klicks gestiegen oder gefallen? Der Rechner trennt Sichtbarkeit und Klickrate." next={["/wissen/viele-impressionen-wenige-klicks/", "/wissen/saisonale-schwankungen/", "/tools/snippet-vorschau/", "/ergebnisse/"]} tool={<CtrTool />}>
      <h2>Woher die Zahlen kommen</h2><p>Öffnen Sie in der Google Search Console den Leistungsbericht. Wählen Sie zwei gleich lange Zeiträume, zum Beispiel zweimal 28 Tage. Klicks und Impressionen stehen über dem Diagramm.</p><h2>Beispiel mit erfundenen Zahlen</h2><p>120 Klicks bei 4.000 Impressionen ergeben 3,0 %. Später sind es 150 Klicks bei 7.500 Impressionen, also 2,0 %. Die Klickrate ist gesunken, obwohl mehr Menschen kamen. Bei gleicher Klickrate wären durch die zusätzliche Sichtbarkeit 105 Klicks dazugekommen, die niedrigere Rate kostet 75. Übrig bleiben 30.</p><h2>Was der Rechner nicht kann</h2><p>Er nennt keine „gute“ Klickrate. Die hängt von Position, Suchbegriff und Gerät ab. Vergleichen Sie Ihre Seite am besten mit sich selbst. <Link href="/wissen/viele-impressionen-wenige-klicks/">So gehen Sie weiter vor</Link></p>
    </ToolPage>
  );
}
