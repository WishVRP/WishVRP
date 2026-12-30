import Link from "next/link";
import { Faq, PageHead } from "@/components/sections";
import { SupportRechner, SupportTabelle } from "@/components/support-rechner";
import { fragen } from "@/lib/faq";
import { getKatalog } from "@/lib/inhalte";
import { coreMeta } from "@/lib/seo";
export const generateMetadata = () => coreMeta("/support/");
export default async function Page() {
  const s = (await getKatalog()).support;
  return (
    <>
      <PageHead crumbs={[{ name: "Leistungen", path: "/leistungen/" }, { name: "Support", path: "/support/" }]} title="Support auf Zeit. Nur, wenn Sie ihn möchten." intro={`Bis zu ${s.minuten} Minuten Hilfe je Leistungsmonat für Fragen und kleine Änderungen. Sie wählen 1 bis ${s.maxMonate} Monate, danach endet der Support von selbst.`}><p className="reihe"><a className="knopf" href="#rechner">Supportzeitraum auswählen</a><Link className="knopf zweit" href="/support/nachbuchen/">Support nachbuchen</Link></p></PageHead>
      <section className="sek hell" id="rechner" aria-labelledby="r"><div className="w"><div className="kopf"><h2 id="r">Wie lange möchten Sie Unterstützung?</h2></div><SupportRechner s={s} /></div></section>
      <section className="sek papier" aria-labelledby="umfang"><div className="w"><div className="kopf"><h2 id="umfang">Wofür der Support da ist</h2></div><div className="zweiteilig" style={{ gap: "2.5rem 8%" }}><div className="stapel"><h3>Das können Sie anfragen</h3><ul className="haken">{s.enthalten.map((x) => <li key={x}>{x}</li>)}</ul></div><div className="stapel"><h3>Das gehört nicht dazu</h3><ul className="liste nein">{s.nicht.map((x) => <li key={x}>{x}</li>)}</ul></div></div></div></section>
      <section className="sek dunkel" aria-labelledby="regeln"><div className="w"><div className="kopf"><h2 id="regeln">Sechs Regeln ohne Kleingedrucktes</h2></div><div className="karten-text drei">{([["Sie melden sich, wir helfen", "Wir arbeiten nur auf Ihre konkrete Anfrage. Automatische Wartung ist nicht enthalten."], ["Start nach der Übergabe", "Der Support beginnt erst, wenn Ihre Website fertig und übergeben ist."], ["Minuten gelten je Monat", "Nicht genutzte Minuten verfallen am Ende des Leistungsmonats."], ["Mehr nur mit Zustimmung", "Dauert etwas länger, nennen wir vorher den Preis. Ohne Ihr Ja passiert nichts."], ["Kein Abo", "Sie zahlen monatlich, solange die gewählte Laufzeit läuft. Danach ist Schluss. Eine Kündigung ist nicht nötig."], ["Fehler beheben wir immer", "Mängel an unserer vereinbarten Arbeit haben mit dem Support nichts zu tun. Dafür zahlen Sie nicht."]]).map(([a, b]) => <div key={a}><h3>{a}</h3><p className="leise">{b}</p></div>)}</div></div></section>
      <section className="sek papier" aria-labelledby="alle"><div className="w"><div className="kopf"><h2 id="alle">Alle Laufzeiten im Überblick</h2><p className="leise">Durch den höheren Rabatt kann eine längere Laufzeit insgesamt weniger kosten. Der Rechner weist Sie darauf hin.</p></div><SupportTabelle s={s} /></div></section>
      <section className="sek hell" aria-labelledby="fragen"><div className="w zweiteilig"><h2 id="fragen">Fragen zum Support</h2><Faq items={await fragen("support")} /></div></section>
    </>
  );
}
