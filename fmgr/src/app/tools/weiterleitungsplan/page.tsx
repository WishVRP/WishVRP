import Link from "next/link";
import { ToolPage } from "@/components/tools/page-frame";
import { RedirectTool } from "@/components/tools/redirects";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/tools/weiterleitungsplan/");
export default function Page() {
  return (
    <ToolPage path="/tools/weiterleitungsplan/" title="Weiterleitungsplan erstellen" intro="Alte Adressen neuen zuordnen, Schleifen und Ketten finden, Regeln sichern." next={["/wissen/weiterleitungsplan-erstellen/", "/tools/relaunch-checkliste/", "/wissen/website-relaunch-seo-ablauf/"]} tool={<RedirectTool />}>
      <h2>Was das Werkzeug findet</h2><ul><li><strong>Schleifen:</strong> A führt zu B und B zurück zu A.</li><li><strong>Ketten:</strong> A führt zu B und B zu C. Besser direkt von A nach C.</li><li><strong>Doppelte Einträge:</strong> Eine alte Adresse mit zwei Zielen.</li><li><strong>Startseite als Ziel:</strong> Besucher landen dann oft auf einer Seite, die nicht passt.</li></ul><h2>Welches Format brauche ich?</h2><p>Die CSV-Datei öffnen Sie in Excel oder geben sie weiter. Apache-Regeln gehören in die Serverkonfiguration oder die .htaccess-Datei, nginx-Regeln in den server-Block. In WordPress und anderen Systemen gibt es oft eine eigene Verwaltung für Weiterleitungen.</p><p>Das Werkzeug ruft keine Adressen ab. Ob ein Ziel existiert, prüfen Sie nach dem Einrichten. <Link href="/wissen/weiterleitungsplan-erstellen/">Zur Anleitung</Link></p>
    </ToolPage>
  );
}
