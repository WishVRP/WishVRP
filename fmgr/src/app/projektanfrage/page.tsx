import { InquiryForm } from "@/components/inquiry-form";
import { PageHead, TaxNote } from "@/components/sections";
import { offerList, priceLabel } from "@/config/offers";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/projektanfrage/");
export default async function Page({ searchParams }: PageProps<"/projektanfrage">) {
  const l = (await searchParams).leistung;
  const preset = offerList.find((o) => o.key === l)?.key;
  return (
    <>
      <PageHead crumbs={[{ name: "Projektanfrage", path: "/projektanfrage/" }]} title="Projekt anfragen" intro="Fünf kurze Schritte. Sie können jederzeit zurückgehen und sehen vor dem Absenden alles noch einmal." />
      <section className="sek hell"><div className="w zweiteilig breit-links">
        <InquiryForm preset={preset} options={offerList.map((o) => ({ key: o.key, label: o.short, price: priceLabel(o), limits: o.limits.slice(-1)[0] }))} />
        <aside className="stapel haft">
          <h2 style={{ fontSize: "1.5rem" }}>Was danach passiert</h2>
          <ol className="ablauf"><li><h3>Wir prüfen den Umfang</h3><p className="leise">Passt Ihr System und die Seitenzahl zum Festpreis?</p></li><li><h3>Sie erhalten Antwort</h3><p className="leise">Ein Angebot mit festem Preis oder eine Rückfrage.</p></li><li><h3>Sie entscheiden</h3><p className="leise">Erst mit Ihrer Annahme beginnt ein Auftrag.</p></li></ol>
          <TaxNote />
        </aside>
      </div></section>
    </>
  );
}
