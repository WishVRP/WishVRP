import Link from "next/link";
import { ToolPage } from "@/components/tools/page-frame";
import { SnippetTool } from "@/components/tools/snippet";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/tools/snippet-vorschau/");
export default function Page() {
  return (
    <ToolPage path="/tools/snippet-vorschau/" title="So könnte Ihr Suchergebnis aussehen" intro="Titel und Beschreibung eintippen, Wirkung sofort sehen. Nichts verlässt Ihren Browser." next={["/wissen/titel-und-beschreibung-schreiben/", "/tools/ctr-rechner/", "/wissen/viele-impressionen-wenige-klicks/", "/seo-check/"]} tool={<SnippetTool />}>
      <h2>Warum wir Pixel messen</h2><p>Suchergebnisse haben eine begrenzte Breite. Ein „W“ braucht mehr Platz als ein „i“. Deshalb zeigt das Werkzeug neben den Zeichen auch die gemessene Textbreite in Arial.</p><p>Die Grenzen in der Vorschau sind Erfahrungswerte und keine Vorgabe von Google. Je nach Gerät und Suche sieht das Ergebnis anders aus. Manchmal schreibt Google den Titel um oder wählt einen anderen Ausschnitt.</p><h2>So nutzen Sie die Vorschau</h2><ol><li>Tragen Sie Ihren jetzigen Titel ein.</li><li>Stellen Sie die Leistung nach vorn.</li><li>Beantworten Sie in der Beschreibung eine Frage, die Kunden wirklich stellen.</li><li>Kopieren Sie beides ins CMS.</li></ol><p>Notieren Sie das Datum. Dann können Sie die Klickrate später mit dem <Link href="/tools/ctr-rechner/">Klickraten-Rechner</Link> vergleichen.</p>
    </ToolPage>
  );
}
