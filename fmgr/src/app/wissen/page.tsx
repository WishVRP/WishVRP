import Link from "next/link";
import { ClosingCheck, PageHead } from "@/components/sections";
import { Library } from "@/components/library";
import { corePages } from "@/config/pages";
import { einsetzen } from "@/config/katalog";
import { beitraege } from "@/lib/artikel";
import { getKatalog } from "@/lib/inhalte";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/wissen/");
const paths = [
  { t: "Ich werde bei Google nicht gefunden", s: ["google-findet-meine-website-nicht", "noindex-robots-canonical", "suchintention-erkennen", "titel-und-beschreibung-schreiben"] },
  { t: "Ich will verstehen, was meine Zahlen bedeuten", s: ["viele-impressionen-wenige-klicks", "saisonale-schwankungen", "google-ki-suche-messen", "anfragen-messen"] },
  { t: "Ich plane eine neue Website", s: ["website-selbst-erstellen-oder-erstellen-lassen", "inhalte-unternehmenswebsite", "wie-lange-dauert-eine-website", "laufende-kosten-website"] },
];
export default async function Page() {
  const k = await getKatalog(), docs = (await beitraege()).filter((d) => d.bereich === "wissen"), by = (s: string) => docs.find((d) => d.bereich === "wissen" && d.slug === s);
  const items = [
    ...docs.map((d) => ({ path: d.path, h: d.h1, k: einsetzen(k, d.kurz), art: d.art, thema: d.thema, such: [d.begriff, d.title, ...d.fragen].join(" ") })),
    ...corePages.filter((p) => p.group === "werkzeug").map((p) => ({ path: p.path, h: p.name, k: einsetzen(k, p.description), art: "Werkzeug", thema: "Werkzeuge", such: p.term })),
  ];
  return (
    <>
      <PageHead crumbs={[{ name: "Wissen", path: "/wissen/" }]} title="Nachschlagen, verstehen, selbst machen" intro="Anleitungen für Betriebe. Jede beginnt mit der kurzen Antwort und endet mit einer Aufgabe." />
      <section className="sek papier" aria-labelledby="pfade"><div className="w">
        <h2 id="pfade" className="vh">Themenpfade</h2>
        <div className="pfade">{paths.map((p) => <div key={p.t}><h3>{p.t}</h3><ol>{p.s.map((s) => by(s)).filter((d) => !!d).map((d) => <li key={d.path}><Link href={d.path}>{d.h1}</Link></li>)}</ol></div>)}</div>
      </div></section>
      <section className="sek hell" aria-labelledby="alle"><div className="w"><div className="kopf"><h2 id="alle">Alle Beiträge und Werkzeuge</h2></div><Library items={items} /></div></section>
      <ClosingCheck title="Theorie an der eigenen Seite testen" />
    </>
  );
}
