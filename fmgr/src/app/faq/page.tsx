import Link from "next/link";
import { Faq, PageHead } from "@/components/sections";
import { gruppen, type Gruppe } from "@/config/faq";
import { errorText } from "@/lib/check/messages";
import { fragen } from "@/lib/faq";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/faq/");
const nurHier: Partial<Record<Gruppe, React.ReactNode>> = { zugaenge: <p className="leise">Fast jeder Dienst kann weitere Personen einladen. Sie behalten die Kontrolle und können uns jederzeit entfernen.</p>, bereich: <p><Link className="pfeil-link" href="/anmelden/">Zur Anmeldung <span aria-hidden="true">→</span></Link></p>, support: <p><Link className="pfeil-link" href="/support/">Support im Überblick <span aria-hidden="true">→</span></Link></p>, kosten: <p><Link className="pfeil-link" href="/preise/">Alle Preise <span aria-hidden="true">→</span></Link></p> };
export default async function Page() {
  const g = await Promise.all((Object.keys(gruppen) as Gruppe[]).map(async (x) => ({ x, items: await fragen(x) })));
  return (
    <>
      <PageHead crumbs={[{ name: "FAQ", path: "/faq/" }]} title="Fragen, die vor dem Auftrag kommen" intro="Kurz beantwortet. Fehlt Ihre Frage, schreiben Sie uns."><p className="reihe">{g.map(({ x }) => <a key={x} href={`#${x}`}>{gruppen[x]}</a>)}<a href="#check">Website-Check</a></p></PageHead>
      {g.map(({ x, items }, i) => items.length > 0 && <section key={x} className={`sek ${i % 2 ? "papier" : "hell"}`} id={x}><div className="w zweiteilig"><div className="stapel haft"><h2>{gruppen[x]}</h2>{nurHier[x]}</div><Faq items={items} /></div></section>)}
      <section className="sek papier" id="check"><div className="w zweiteilig"><div className="stapel haft"><h2>Website-Check</h2><p className="leise">Diese Meldungen können erscheinen. <Link href="/seo-check/methodik/">Alle Regeln</Link></p></div>
        <Faq items={[...(["robots", "zeit", "dns", "status", "ziel", "netz"] as const).map((k) => ({ q: errorText[k].titel, a: <p>{errorText[k].text}</p> })), { q: "So speichern Sie eine Seite als HTML-Datei", a: <p>Öffnen Sie die Seite am Computer im Browser. Drücken Sie Strg + S, am Mac Cmd + S. Wählen Sie „Nur HTML“ und laden Sie die Datei im Website-Check. Die Auswertung geschieht in Ihrem Browser.</p> }]} /></div></section>
      <section className="sek lime abschluss"><div className="w stapel"><h2>Ihre Frage war nicht dabei?</h2><p className="reihe"><Link className="knopf" href="/kontakt/">Frage stellen</Link></p></div></section>
    </>
  );
}
