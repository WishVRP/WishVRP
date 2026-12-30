import { Missing } from "@/components/missing";
import { PageHead } from "@/components/sections";
import { site } from "@/config/site";
import { coreMeta } from "@/lib/seo";
import { getBetreiber } from "@/lib/inhalte";
export const generateMetadata = () => coreMeta("/impressum/");
export default async function Page() {
  const o = await getBetreiber();
  return <><PageHead crumbs={[{ name: "Impressum", path: "/impressum/" }]} title="Impressum" /><section className="sek hell"><div className="w"><div className="prosa schmal">
    {!site.approvals.imprint && <p className="hinweis warnung">Entwurf. Diese Angaben müssen vor dem Livebetrieb ergänzt und fachlich geprüft werden.</p>}
    <h2>Angaben zum Anbieter</h2><p>{o.legalName || <Missing what="Name und Rechtsform" />}<br />{o.street || <Missing what="Straße und Hausnummer" />}<br />{o.city || <Missing what="Postleitzahl und Ort" />}</p>
    {(o.represented || !o.legalName) && <><h2>Vertreten durch</h2><p>{o.represented || <Missing what="Vertretungsberechtigte, falls erforderlich" />}</p></>}
    <h2>Kontakt</h2><p>E-Mail: {o.email ? <a href={`mailto:${o.email}`}>{o.email}</a> : <Missing what="E-Mail-Adresse" />}{o.phone && <><br />Telefon: {o.phone}</>}</p>
    {(o.vatId || !o.legalName) && <><h2>Umsatzsteuer</h2><p>{o.vatId || <Missing what="USt-IdNr., falls vorhanden" />}</p></>}
    <h2>Bilder und Schriften</h2><p>Die Fotos und Ansichten zum Projekt Messermanufaktur Ulbrich verwenden wir mit Zustimmung des Kunden. Schriften: Space Grotesk und Manrope, beide unter der SIL Open Font License, von unserem Server geladen.</p>
  </div></div></section></>;
}
