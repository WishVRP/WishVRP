import type { CSSProperties, ReactNode } from "react";
import type { Design } from "@/config/designs";

/** Zeichnet ein Designkonzept als skalierbares Layout: Alle Maße hängen an der Breite des Rahmens. Reine Ansicht, deshalb ohne Links und für Vorleseprogramme als ein Bild beschrieben. */
export function Entwurf({ d, mobil = false, kurz = false }: { d: Design; mobil?: boolean; kurz?: boolean }) {
  const [bg, tx, ak, akt, f2, t2] = d.f;
  const stil = { "--bg": bg, "--tx": tx, "--ak": ak, "--akt": akt, "--f2": f2, "--t2": t2 } as CSSProperties;
  return (
    <div className="ew" role="img" aria-label={`Designkonzept ${d.name}, Ansicht ${mobil ? "Smartphone" : "Desktop"}: ${d.idee}`}>
      <div className={`ew-i a-${d.aufbau} ${mobil ? "mo" : "de"} s-${d.schrift[0]} t-${d.schrift[1]}`} style={stil} aria-hidden="true">
        <Kopf d={d} mobil={mobil} />
        {seite[d.aufbau](d, mobil)}
        {!kurz && <div className="ew-schluss"><strong>{d.schluss}</strong><i className="kn">{d.cta}</i></div>}
        {!kurz && <div className="ew-fuss"><b>{d.firma}</b><span>Impressum</span><span>Datenschutz</span></div>}
      </div>
    </div>
  );
}
const Kopf = ({ d, mobil }: { d: Design; mobil: boolean }) => <div className="ew-kopf"><b className="fi">{d.firma}</b>{mobil ? <u /> : <><span className="na">{d.nav.map((n) => <span key={n}>{n}</span>)}</span><i className="kn k">{d.cta}</i></>}</div>;
/* eslint-disable @next/next/no-img-element -- Bilder sind bereits verkleinert und kommen in festen Größen */
const Bild = ({ n, gross, k = "" }: { n: string; gross?: boolean; k?: string }) => <img className={`bi ${k}`} src={`/entwuerfe/bild/${n}-${gross ? 1500 : 700}.webp`} alt="" />;
const Text = ({ d, children }: { d: Design; children?: ReactNode }) => <div className="tx"><div className="h1">{d.h1}</div><p>{d.sub}</p><div className="kns"><i className="kn">{d.cta}</i><i className="kn z">{d.cta2}</i></div>{children}</div>;
const Feld = ({ t, w }: { t: string; w: string }) => <span className="fe"><small>{t}</small><em>{w}</em></span>;
const felder: Record<string, [string, string][]> = { dachdecker: [["Worum geht es?", "Reparatur"], ["Postleitzahl", "12345"], ["Wann passt es?", "Vormittags"]], umzugsunternehmen: [["Von", "Musterstadt"], ["Nach", "Beispielhausen"], ["Zimmer", "3"], ["Termin", "Ende Mai"]] };

const seite: Record<Design["aufbau"], (d: Design, m: boolean) => ReactNode> = {
  kino: (d) => <><div className="held"><Bild n={d.bilder[0]} gross /><Text d={d} /></div><div className="ab"><div className="h2">{d.titel2}</div><div className="pakete">{d.punkte.map(([t, x, z]) => <div key={t}><small>{z}</small><div className="h3">{t}</div><p>{x}</p></div>)}</div></div><div className="zwei"><Bild n={d.bilder[1]} /><Bild n={d.bilder[2]} /></div></>,
  geteilt: (d) => <><div className="held"><Text d={d} /><Bild n={d.bilder[0]} gross /></div><div className="ab f2"><div className="h2">{d.titel2}</div><div className="vier">{d.punkte.map(([t, x], i) => <div key={t}><small>{String(i + 1).padStart(2, "0")}</small><div className="h3">{t}</div><p>{x}</p></div>)}</div></div><div className="zwei ungleich"><Bild n={d.bilder[1]} /><Bild n={d.bilder[2]} /></div></>,
  magazin: (d) => <><div className="held"><div className="h1">{d.h1}</div><div className="unter"><Bild n={d.bilder[0]} gross /><div className="tx"><p>{d.sub}</p><i className="kn">{d.cta}</i></div></div></div><div className="ab liste"><div className="h2">{d.titel2}</div><div>{d.punkte.map(([t, x, z]) => <div className="ze" key={t}><div className="h3">{t}</div><p>{x}</p><small>{z}</small></div>)}</div></div><div className="zwei"><Bild n={d.bilder[1]} /><Bild n={d.bilder[2]} /></div></>,
  karten: (d) => <><div className="held"><Text d={d} /><Bild n={d.bilder[0]} gross /></div><div className="ab"><div className="h2">{d.titel2}</div><div className="vier">{d.punkte.map(([t, x]) => <div key={t}><u /><div className="h3">{t}</div><p>{x}</p></div>)}</div></div><div className="zwei"><Bild n={d.bilder[1]} /><Bild n={d.bilder[2]} /></div></>,
  raster: (d) => <><div className="held"><div className="h1">{d.h1}</div><div className="tx"><p>{d.sub}</p><i className="kn">{d.cta}</i></div><Bild n={d.bilder[0]} gross /></div><div className="ab"><div className="h2">{d.titel2}</div>{d.punkte.map(([t, x], i) => <div className="ze" key={t}><small>{i + 1}</small><div className="h3">{t}</div><p>{x}</p></div>)}</div><div className="zwei"><Bild n={d.bilder[1]} /><Bild n={d.bilder[2]} /></div></>,
  menue: (d) => <><div className="held"><Bild n={d.bilder[0]} gross /><Text d={d} /></div><div className="ab"><Bild n={d.bilder[1]} /><div className="karte"><div className="h2">{d.titel2}</div>{d.punkte.map(([t, x]) => <div className="ze" key={t}><div className="h3">{t}</div><p>{x}</p></div>)}</div></div><Bild n={d.bilder[2]} k="band" /></>,
  katalog: (d) => <><div className="held"><Text d={d} /><div className="suche"><Feld t={d.branche === "autohandel" ? "Marke" : "Ort"} w="Alle" /><Feld t={d.branche === "autohandel" ? "Preis bis" : "Zimmer ab"} w={d.branche === "autohandel" ? "beliebig" : "3"} /><i className="kn">{d.branche === "autohandel" ? "Treffer zeigen" : "Suchen"}</i></div></div><div className="ab"><div className="h2">{d.titel2}</div><div className="drei">{d.punkte.map(([t, x, z], i) => <div key={t}><Bild n={d.bilder[i]} gross={i === 0} /><div className="h3">{t}</div><p>{x}</p><small>{z}</small></div>)}</div></div></>,
  formular: (d) => <><div className="held"><Bild n={d.bilder[0]} gross /><Text d={d} /><div className="form"><div className="h3">{d.cta}</div>{(felder[d.branche] ?? []).map(([t, w]) => <Feld key={t} t={t} w={w} />)}<i className="kn">Weiter</i></div></div><div className="ab"><div className="h2">{d.titel2}</div><div className="drei">{d.punkte.map(([t, x]) => <div key={t}><div className="h3">{t}</div><p>{x}</p></div>)}</div></div><div className="zwei"><Bild n={d.bilder[1]} /><Bild n={d.bilder[2]} /></div></>,
  streifen: (d) => <><div className="held"><div className="h1">{d.h1}</div><Bild n={d.bilder[0]} gross /><div className="tx"><p>{d.sub}</p><i className="kn">{d.cta}</i></div></div><div className="ab f2"><div className="h2">{d.titel2}</div><div className="drei">{d.punkte.map(([t, x], i) => <div key={t}><small>{i + 1}</small><div className="h3">{t}</div><p>{x}</p></div>)}</div></div><div className="zwei"><Bild n={d.bilder[1]} /><Bild n={d.bilder[2]} /></div></>,
  natur: (d) => <><div className="held"><Text d={d} /><div className="bogen"><Bild n={d.bilder[0]} gross /></div></div><div className="ab"><div className="h2">{d.titel2}</div><div className="weg">{d.punkte.map(([t, x], i) => <div key={t}>{i < 3 && <Bild n={d.bilder[[1, 2, 0][i]]} />}<div className="h3">{t}</div><p>{x}</p></div>)}</div></div></>,
};
