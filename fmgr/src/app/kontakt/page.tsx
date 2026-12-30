import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { Kontaktwege } from "@/components/kontaktwege";
import { site } from "@/config/site";
import { Missing } from "@/components/missing";
import { PageHead } from "@/components/sections";
import { coreMeta } from "@/lib/seo";
import { getBetreiber } from "@/lib/inhalte";
export const generateMetadata = () => coreMeta("/kontakt/");
export default async function Page() {
  const o = await getBetreiber();
  return (
    <>
      <PageHead crumbs={[{ name: "Kontakt", path: "/kontakt/" }]} title="Sprechen wir über Ihre Website" intro={<>Sie erreichen {o.represented ? <>{o.represented}, Gründer von FMGR,</> : "uns"} direkt. Wählen Sie den Weg, der Ihnen am liebsten ist.</>} />
      <section className="sek hell"><div className="w">
        <h2 className="vh">Kontaktwege</h2><Kontaktwege k={o} rueckruf={site.features.callback} />
        <div className="zweiteilig" style={{ marginTop: "clamp(2.5rem, 5vw, 4.5rem)" }}>
        <div className="stapel" id="nachricht"><h2>Kurze Nachricht</h2><ContactForm rueckruf={site.features.callback} /></div>
        <div className="stapel"><h2>Anschrift</h2>
          <address style={{ fontStyle: "normal" }} className="stapel"><p>{o.legalName}<br />{o.represented && <>Inhaber: {o.represented}<br /></>}{o.street || <Missing what="Anschrift" />}<br />{o.city}</p>{!o.email && site.mode !== "live" && <p><Missing what="E-Mail-Adresse" /></p>}</address>
          <h3 style={{ marginTop: "2.5rem" }}>Das hilft uns bei der Antwort</h3><ul className="liste"><li>Die Adresse Ihrer Website, falls es eine gibt</li><li>Ihre wichtigste Leistung und Ihr Einsatzgebiet</li><li>Was Sie stört oder was fehlt</li></ul>
          <h3 style={{ marginTop: "2.5rem" }}>Schneller selbst gelöst?</h3><p>Fragen zum Website-Check, zu Zugängen und zum Ablauf beantwortet die Seite <Link href="/faq/">Häufige Fragen</Link>.</p></div>
      </div></div></section>
    </>
  );
}
