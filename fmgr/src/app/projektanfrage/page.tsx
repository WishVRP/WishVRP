import Link from "next/link";
import { DirektForm } from "@/components/direkt-form";
import { InquiryForm } from "@/components/inquiry-form";
import { PageHead, TaxNote } from "@/components/sections";
import { euro, leistungKeys } from "@/config/katalog";
import { getKatalog } from "@/lib/inhalte";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/projektanfrage/");
export default async function Page({ searchParams }: PageProps<"/projektanfrage">) {
  const { leistung: l, art } = await searchParams, k = await getKatalog();
  const options = [
    ...leistungKeys.map((x) => { const o = k.leistungen[x]; return { key: x as string, label: o.name, price: `${euro(o.cents)} einmalig`, limits: o.grenzen[0] }; }),
    { key: "individuell", label: k.individuell.name, price: "eigenes Angebot", limits: "z. B. Shop, Buchung, mehrere Sprachen" },
    { key: "unsicher", label: "Ich bin mir noch unsicher", price: "Beratung", limits: "Wir schlagen einen Weg vor" },
  ];
  return (
    <>
      <PageHead crumbs={[{ name: "Projektanfrage", path: "/projektanfrage/" }]} title="Unverbindliches Angebot erhalten" intro={art === "direkt" ? "Drei Angaben genügen. Den Rest klären wir danach gemeinsam." : "Fünf kurze Schritte. Vor dem Absenden sehen Sie alles noch einmal."}><p>{art === "direkt" ? <Link href="/projektanfrage/">Lieber mit allen Angaben anfragen</Link> : <Link href="/projektanfrage/?art=direkt">Lieber direkt anfragen</Link>} oder den Preis im <Link href="/website-planen/">Konfigurator</Link> selbst berechnen.</p></PageHead>
      <section className="sek hell"><div className="w zweiteilig breit-links">
        {art === "direkt" ? <DirektForm /> : <InquiryForm preset={options.find((o) => o.key === l)?.key} options={options} />}
        <aside className="stapel haft">
          <h2 style={{ fontSize: "1.5rem" }}>Was danach passiert</h2>
          <ol className="ablauf"><li><h3>Wir prüfen den Umfang</h3><p className="leise">Passt Ihr Vorhaben zum Festpreis?</p></li><li><h3>Sie erhalten Antwort</h3><p className="leise">Ein Angebot mit festem Preis oder eine Rückfrage.</p></li><li><h3>Sie entscheiden</h3><p className="leise">Erst mit Ihrer Annahme beginnt ein Auftrag.</p></li></ol>
          <TaxNote />
        </aside>
      </div></section>
    </>
  );
}
