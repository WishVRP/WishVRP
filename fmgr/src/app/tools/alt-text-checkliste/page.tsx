import Link from "next/link";
import { ToolPage } from "@/components/tools/page-frame";
import { AltTool } from "@/components/tools/alttext";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/tools/alt-text-checkliste/");
export default function Page() {
  return (
    <ToolPage path="/tools/alt-text-checkliste/" title="Braucht dieses Bild einen Alt-Text?" intro="Drei Fragen, eine Empfehlung und eine Prüfung Ihres Textes." next={["/wissen/alt-texte/", "/seo-check/", "/tools/relaunch-checkliste/"]} tool={<AltTool />}>
      <h2>Checkliste für jedes Bild</h2><ol><li>Stellen Sie sich vor, Sie lesen die Seite am Telefon vor. Würden Sie das Bild erwähnen?</li><li>Wenn ja: Was würden Sie sagen? Das ist Ihr Alt-Text.</li><li>Wenn nein: Leeres Attribut setzen.</li><li>Ist das Bild ein Link? Dann beschreiben Sie das Ziel.</li><li>Steht Text im Bild? Dann gehört er auch in den Alt-Text oder besser direkt auf die Seite.</li></ol><p>Das Werkzeug sieht Ihr Bild nicht. Es prüft nur den Text. <Link href="/wissen/alt-texte/">Beispiele für Betriebe</Link></p>
    </ToolPage>
  );
}
