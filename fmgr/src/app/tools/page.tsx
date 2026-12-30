import Link from "next/link";
import { ClosingCheck, PageHead } from "@/components/sections";
import { corePages } from "@/config/pages";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/tools/");
const wann: Record<string, string> = { "/tools/snippet-vorschau/": "Ich schreibe gerade einen Seitentitel", "/tools/ctr-rechner/": "Meine Klicks haben sich verändert", "/tools/json-ld-pruefer/": "Google meldet einen Fehler in strukturierten Daten", "/tools/weiterleitungsplan/": "Meine Adressen ändern sich", "/tools/seo-briefing/": "Ich brauche eine neue Seite", "/tools/alt-text-checkliste/": "Ich lade Bilder hoch", "/tools/relaunch-checkliste/": "Eine neue Website steht an" };
export default function Page() {
  return (
    <>
      <PageHead crumbs={[{ name: "Werkzeuge", path: "/tools/" }]} title="Welche Aufgabe steht an?" intro="Sieben Werkzeuge, die in Ihrem Browser laufen. Ohne Konto, mit Beispieldaten zum Ausprobieren." />
      <section className="sek papier"><div className="w"><ul className="aufgaben-wahl">{corePages.filter((p) => p.group === "werkzeug").map((p) => <li key={p.path}><Link href={p.path}><span className="leise">{wann[p.path]}</span><strong>{p.name}</strong><span className="pfeil-link">{p.cta} <span aria-hidden="true">→</span></span></Link></li>)}</ul></div></section>
      <ClosingCheck title="Das achte Werkzeug: der Website-Check" text="Er liest eine ganze Seite und sagt, womit Sie anfangen können." />
    </>
  );
}
