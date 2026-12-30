import Link from "next/link";
import { Galerie } from "@/components/galerie";
import { PageHead } from "@/components/sections";
import { designs } from "@/config/designs";
import { inhalt } from "@/lib/inhalte";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/webdesign/beispiele/");
export default async function Page() {
  const aus = (await inhalt<string[]>("designs-aus")) ?? [], items = designs.filter((d) => !aus.includes(d.slug)).map(({ slug, name, branche, stil, idee }) => ({ slug, name, branche, stil, idee }));
  return (
    <>
      <PageHead crumbs={[{ name: "Webdesign", path: "/webdesign/" }, { name: "Designbeispiele", path: "/webdesign/beispiele/" }]} title="Finden Sie den Stil, der zu Ihnen passt" intro={`${items.length} Designkonzepte für ${items.length} Branchen. Die Betriebe sind erfunden, die Gestaltung können Sie haben.`} />
      <section className="sek hell"><div className="w"><Galerie items={items} /></div></section>
      <section className="sek papier" aria-labelledby="echt"><div className="w zweiteilig"><h2 id="echt">Und in echt?</h2><div className="stapel"><p className="vor">Konzepte zeigen, was möglich ist. Eine Website, die wir für einen Kunden gebaut haben, sehen Sie in der Fallstudie.</p><p><Link className="pfeil-link" href="/ergebnisse/messermanufaktur-ulbrich/">Messermanufaktur Ulbrich <span aria-hidden="true">→</span></Link></p></div></div></section>
      <section className="sek lime abschluss"><div className="w stapel"><h2>Nichts Passendes dabei?</h2><p className="vor">Beschreiben Sie, was Ihnen gefällt. Ein Konzept zu wählen, ist freiwillig.</p><p className="reihe"><Link className="knopf" href="/website-planen/">Mein Projekt zusammenstellen</Link></p></div></section>
    </>
  );
}
