import Link from "next/link";
import { ContactForm } from "@/components/contact-form";
import { Missing } from "@/components/missing";
import { PageHead } from "@/components/sections";
import { coreMeta } from "@/lib/seo";
import { getBetreiber } from "@/lib/inhalte";
export const generateMetadata = () => coreMeta("/kontakt/");
export default async function Page() {
  const o = await getBetreiber();
  return (
    <>
      <PageHead crumbs={[{ name: "Kontakt", path: "/kontakt/" }]} title="Sprechen wir über Ihre Website" intro="Für ein Angebot nutzen Sie am besten die Projektanfrage. Für alles andere genügt eine kurze Nachricht."><p className="reihe"><Link className="knopf" href="/projektanfrage/">Zur Projektanfrage</Link></p></PageHead>
      <section className="sek hell"><div className="w zweiteilig">
        <div className="stapel"><h2>Kurze Nachricht</h2><ContactForm /></div>
        <div className="stapel"><h2>Direkt</h2>
          <address style={{ fontStyle: "normal" }} className="stapel"><p>{o.legalName || <Missing what="Name des Betreibers" />}<br />{o.street && <>{o.street}<br /></>}{o.city}</p><p>{o.email ? <a href={`mailto:${o.email}`}>{o.email}</a> : <Missing what="E-Mail-Adresse" />}</p>{o.phone && <p><a href={`tel:${o.phone.replace(/[^+\d]/g, "")}`}>{o.phone}</a></p>}</address>
          <h3 style={{ marginTop: "2.5rem" }}>Das hilft uns bei der Antwort</h3><ul className="liste"><li>Die Adresse Ihrer Website, falls es eine gibt</li><li>Ihre wichtigste Leistung und Ihr Einsatzgebiet</li><li>Was Sie stört oder was fehlt</li></ul>
          <h3 style={{ marginTop: "2.5rem" }}>Schneller selbst gelöst?</h3><p>Fragen zum Website-Check, zu Zugängen und zum Ablauf beantwortet die Seite <Link href="/faq/">Häufige Fragen</Link>.</p></div>
      </div></section>
    </>
  );
}
