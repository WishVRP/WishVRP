import { Missing } from "@/components/missing";
import { PageHead } from "@/components/sections";
import { telLink } from "@/config/kontakt";
import { site, taxNote } from "@/config/site";
import { coreMeta } from "@/lib/seo";
import { getBetreiber } from "@/lib/inhalte";
export const generateMetadata = () => coreMeta("/impressum/");
export default async function Page() {
  const o = await getBetreiber();
  return <><PageHead crumbs={[{ name: "Impressum", path: "/impressum/" }]} title="Impressum" /><section className="sek hell"><div className="w"><div className="prosa schmal">
    {!site.approvals.imprint && <p className="hinweis warnung">Entwurf. Diese Angaben müssen vor dem Livebetrieb ergänzt und fachlich geprüft werden.</p>}
    <h2>Angaben zum Anbieter</h2><p>{o.legalName}<br />{o.represented ? <>Inhaber: {o.represented}</> : <Missing what="Inhaber" />}<br />{o.street || <Missing what="Straße und Hausnummer" />}<br />{o.city || <Missing what="Postleitzahl und Ort" />}</p><p>Rechtsform: {o.legalForm || <Missing what="Rechtsform" />}. {site.name} ist die Marke von {o.legalName}.</p>
    <h2>Kontakt</h2><p>E-Mail: {o.email ? <a href={`mailto:${o.email}`}>{o.email}</a> : <Missing what="E-Mail-Adresse" />}{o.phone ? <><br />Telefon: <a href={telLink(o.phone)}>{o.phone}</a></> : <><br /><Missing what="Telefonnummer oder ein anderer schneller Kontaktweg" /></>}</p>
    <h2>Umsatzsteuer</h2><p>{o.vatId && <>Umsatzsteuer-Identifikationsnummer: {o.vatId}<br /></>}{taxNote}</p>
    <h2>Bilder und Schriften</h2><p>Die Fotos und Ansichten zum Projekt Messermanufaktur Ulbrich verwenden wir mit Zustimmung des Kunden. Schriften: Space Grotesk und Manrope, beide unter der SIL Open Font License, von unserem Server geladen.</p>
  </div></div></section></>;
}
