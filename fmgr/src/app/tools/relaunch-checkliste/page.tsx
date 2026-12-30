import Link from "next/link";
import { ToolPage } from "@/components/tools/page-frame";
import { RelaunchTool } from "@/components/tools/relaunch";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/tools/relaunch-checkliste/");
export default function Page() {
  return (
    <ToolPage path="/tools/relaunch-checkliste/" title="Relaunch-Checkliste" intro="26 Punkte von der ersten Liste bis zum Vergleich nach 90 Tagen." next={["/wissen/website-relaunch-seo-ablauf/", "/tools/weiterleitungsplan/", "/webdesign/"]} tool={<RelaunchTool />}>
      <h2>So nutzen Sie die Liste</h2><p>Gehen Sie sie einmal ganz durch, bevor der Entwurf beginnt. Viele Punkte kosten vorher wenige Minuten und hinterher Tage. Tragen Sie zu jedem Punkt eine verantwortliche Person ein, zum Beispiel in der gesicherten Textdatei.</p><p>Nicht jeder Punkt passt zu jeder Website. Eine Seite mit fünf Unterseiten braucht keinen wöchentlichen Bericht. Die Weiterleitungen und das Entfernen von noindex gelten aber immer. <Link href="/wissen/website-relaunch-seo-ablauf/">Hintergründe zum Ablauf</Link></p>
    </ToolPage>
  );
}
