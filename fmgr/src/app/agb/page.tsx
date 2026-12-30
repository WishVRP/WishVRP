import Link from "next/link";
import { Missing } from "@/components/missing";
import { PageHead } from "@/components/sections";
import { site, taxNote } from "@/config/site";
import { getKatalog } from "@/lib/inhalte";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/agb/");
/** Keine erfundenen Klauseln: Bis geprüfte AGB vorliegen, stehen hier nur die sachlichen Zusagen aus Angebot und Website. */
export default async function Page() {
  const k = await getKatalog();
  return <><PageHead crumbs={[{ name: "AGB", path: "/agb/" }]} title="Allgemeine Geschäftsbedingungen" intro="Maßgeblich ist immer das Angebot, das Sie annehmen." /><section className="sek hell"><div className="w"><div className="prosa schmal">
    {!site.approvals.terms && site.mode !== "live" && <p className="hinweis warnung">Vor der Veröffentlichung zu klären: Es liegen noch keine rechtlich geprüften AGB vor. <Missing what="Geprüfter AGB-Text, Zahlungsbedingungen und Haftungsregeln" /></p>}
    <p>Unser Angebot richtet sich an Geschäftskunden. Bis hier vollständige Bedingungen stehen, fassen wir zusammen, was auf dieser Website über die Zusammenarbeit gesagt wird.</p>
    <h2>Vertrag</h2><p>Eine Anfrage verpflichtet zu nichts. Ein Auftrag entsteht erst, wenn Sie ein Angebot annehmen. Darin stehen Umfang, Grenzen, Preis und Gültigkeit.</p>
    <h2>Preise</h2><p>Website-Pakete und die Optimierung bestehender Websites haben einen einmaligen Preis. {taxNote} Zusätzliche Arbeiten führen wir nur nach Ihrer vorherigen Zustimmung aus. Hosting, Domain, Lizenzen und Dienste anderer Anbieter zahlen Sie dort.</p>
    <h2>Mitwirkung</h2><p>Was Sie beisteuern, steht im Angebot. Texte für Impressum und Datenschutz liefern Sie. Rechtsberatung bieten wir nicht an.</p>
    <h2>Optionaler Support</h2><p>Support umfasst bis zu {k.support.minuten} Minuten je Leistungsmonat, wird monatlich abgerechnet und endet nach der gewählten Laufzeit ohne Kündigung. Nicht genutzte Minuten verfallen. Einzelheiten stehen auf der Seite <Link href="/support/">Support</Link>.</p>
    <h2>Mängel</h2><p>Mängel an der vereinbarten Leistung beheben wir unabhängig davon, ob Sie Support gebucht haben.</p>
  </div></div></section></>;
}
