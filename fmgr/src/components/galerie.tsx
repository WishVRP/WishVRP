"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { branchen } from "@/config/branchen";
import { merkmale, merkmalNamen, type Merkmale } from "@/config/design-merkmale";
import { stilNamen, type Design, type Stil } from "@/config/designs-typen";
import { melden } from "./melden";
import { Mockup } from "./mockup";
import { Icon2 } from "./ui/icons2";
const Live = dynamic(() => import("./entwurf/live"), { ssr: false, loading: () => <p className="live-laedt" role="status">Ansicht wird geladen …</p> });
type Item = Pick<Design, "slug" | "name" | "branche" | "stil" | "idee"> & { farben: string[]; schriften: string };
const MERK = "fmgr-favoriten", bn = (s: string) => branchen.find((b) => b.slug === s)?.name ?? s;
const felder = Object.keys(merkmalNamen) as (keyof Merkmale)[];
export function Galerie({ items }: { items: Item[] }) {
  const [b, setB] = useState(""), [s, setS] = useState(""), [nurFav, setNurFav] = useState(false), [fav, setFav] = useState<string[]>([]), [geraet, setGeraet] = useState<"d" | "m">("d"), [offen, setOffen] = useState<Item | null>(null), [paar, setPaar] = useState<string[]>([]), [gegen, setGegen] = useState(false);
  const dlg = useRef<HTMLDialogElement>(null), vgl = useRef<HTMLDialogElement>(null);
  /* eslint-disable react-hooks/set-state-in-effect -- Favoriten liegen nur im Browser */
  useEffect(() => { try { const f = JSON.parse(localStorage.getItem(MERK) ?? "[]") as unknown; if (Array.isArray(f)) setFav(f.filter((x): x is string => typeof x === "string")); } catch { /* keine */ } const q = new URLSearchParams(location.search).get("branche"); if (q && items.some((i) => i.branche === q)) setB(q); }, [items]);
  /* eslint-enable react-hooks/set-state-in-effect */
  const merke = (x: string) => setFav((f) => { const n = f.includes(x) ? f.filter((y) => y !== x) : [...f, x]; try { localStorage.setItem(MERK, JSON.stringify(n)); } catch { /* gilt dann nur bis zum Schließen */ } return n; });
  const da = items.filter((i) => (!b || i.branche === b) && (!s || i.stil === s) && (!nurFav || fav.includes(i.slug)));
  const zeige = (i: Item) => { setOffen(i); melden("design_offen"); requestAnimationFrame(() => { if (!dlg.current?.open) dlg.current?.showModal(); dlg.current?.scrollTo(0, 0); }); };
  const nachbar = (r: number) => offen && zeige(da[(da.findIndex((x) => x.slug === offen.slug) + r + da.length) % da.length] ?? offen);
  const waehle = (x: string) => setPaar((p) => (p.includes(x) ? p.filter((y) => y !== x) : [...p, x].slice(-2)));
  const vergleiche = () => { setGegen(true); requestAnimationFrame(() => vgl.current?.showModal()); };
  const herz = (i: Item) => <button type="button" className="merken" aria-pressed={fav.includes(i.slug)} onClick={() => merke(i.slug)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S4 15 4 9.200A4.200 4.200 0 0 1 12 7a4.200 4.200 0 0 1 8 2.200C20 15 12 20 12 20z" /></svg>{fav.includes(i.slug) ? "Gemerkt" : "Merken"}<span className="vh"> – {i.name}</span></button>;
  const wahl = <div className="umschalter" role="group" aria-label="Ansicht"><button type="button" aria-pressed={geraet === "d"} onClick={() => setGeraet("d")}>Desktop</button><button type="button" aria-pressed={geraet === "m"} onClick={() => setGeraet("m")}>Smartphone</button></div>;
  const farben = (i: Item) => <span className="farben" role="img" aria-label={`Farben: ${i.farben.join(", ")}`}>{i.farben.map((f, n) => <i key={n} style={{ background: f }} />)}</span>;
  const zwei = paar.map((x) => items.find((i) => i.slug === x)).filter((x): x is Item => !!x);
  return (
    <>
      <div className="filter" style={{ marginBottom: "2.5rem" }}>
        <div className="reihe" style={{ alignItems: "end" }}><div className="feld" style={{ flex: "1 1 16rem", maxWidth: "24rem" }}><label htmlFor="g-b">Branche</label><select id="g-b" className="eingabe" value={b} onChange={(e) => setB(e.target.value)}><option value="">Alle Branchen</option>{items.map((i) => <option key={i.branche} value={i.branche}>{bn(i.branche)}</option>).sort((x, y) => bn(x.key!).localeCompare(bn(y.key!), "de"))}</select></div>{wahl}</div>
        <div className="chips" role="group" aria-label="Designrichtung"><button type="button" aria-pressed={!s} onClick={() => setS("")}>Alle Stile</button>{(Object.keys(stilNamen) as Stil[]).filter((x) => items.some((i) => i.stil === x)).map((x) => <button key={x} type="button" aria-pressed={s === x} onClick={() => setS(s === x ? "" : x)}>{stilNamen[x]}</button>)}{fav.length > 0 && <button type="button" aria-pressed={nurFav} onClick={() => setNurFav(!nurFav)}>Meine Favoriten ({fav.length})</button>}</div>
        <p role="status" className="leise">{da.length === 1 ? "1 Konzept" : `${da.length} Konzepte`}. Zwei davon können Sie direkt gegenüberstellen.</p>
      </div>
      {da.length ? <ul className={`galerie${geraet === "m" ? " mobil" : ""}`}>{da.map((i) => (
        <li key={i.slug} className="gk"><button type="button" className="bild-knopf" onClick={() => zeige(i)} aria-label={`${i.name} groß ansehen`}><Mockup d={i} nur={geraet} /></button>
          <div className="gk-zeile"><p className="demo-chip">Designkonzept {bn(i.branche)}</p>{farben(i)}</div><h2>{i.name}</h2><p className="leise">{stilNamen[i.stil]}. {i.idee}</p><p className="leise klein">Mit dabei: {merkmale[i.slug].funktion}</p>
          <div className="reihe">{herz(i)}<button type="button" className="merken" aria-pressed={paar.includes(i.slug)} onClick={() => waehle(i.slug)}><Icon2 name="vergleich" />{paar.includes(i.slug) ? "Im Vergleich" : "Vergleichen"}<span className="vh"> – {i.name}</span></button><button type="button" className="link-knopf" onClick={() => zeige(i)}>Vollbild<span className="vh"> – {i.name}</span></button></div>
          <p><Link className="knopf klein-k" href={`/website-planen/?design=${i.slug}`}>So eine Website möchte ich<span className="vh"> – {i.name}</span></Link></p></li>))}</ul>
        : <div className="hinweis"><p>Dazu gibt es noch kein Konzept.</p><p><button type="button" className="link-knopf" onClick={() => { setB(""); setS(""); setNurFav(false); }}>Alle Konzepte zeigen</button></p></div>}
      {paar.length > 0 && <div className="vgl-leiste" role="region" aria-label="Designvergleich"><p aria-live="polite">{zwei.length === 1 ? <><strong>{zwei[0].name}</strong> gewählt. Wählen Sie noch eines.</> : <><strong>{zwei[0].name}</strong> und <strong>{zwei[1].name}</strong></>}</p><div className="reihe">{zwei.length === 2 && <button type="button" className="knopf klein-k" onClick={vergleiche}>Gegenüberstellen</button>}<button type="button" className="link-knopf" onClick={() => setPaar([])}>Leeren</button></div></div>}
      <dialog ref={dlg} className="gross dunkel" aria-label={offen ? `Designkonzept ${offen.name}` : "Designkonzept"} onClose={() => setOffen(null)} onKeyDown={(e) => { if (e.key === "ArrowRight") nachbar(1); if (e.key === "ArrowLeft") nachbar(-1); }}>
        {offen && <div className="gross-innen"><div className="gross-kopf"><div><h2>{offen.name}</h2><p className="leise klein">Designkonzept, erfundener Betrieb. {bn(offen.branche)}</p></div><div className="reihe">{wahl}{da.length > 1 && <><button type="button" className="knopf zweit klein-k" onClick={() => nachbar(-1)}>Zurück</button><button type="button" className="knopf zweit klein-k" onClick={() => nachbar(1)}>Nächstes</button></>}<Link className="knopf klein-k" href={`/website-planen/?design=${offen.slug}`}>So eine Website möchte ich</Link><button type="button" className="knopf zweit klein-k" onClick={() => dlg.current?.close()}>Schließen</button></div></div>
          <div className="gross-bild"><div className={`live-rahmen${geraet === "m" ? " handy" : ""}`}><Live slug={offen.slug} mobil={geraet === "m"} /></div>
            <dl className="merkmale">{felder.map((f) => <div key={f}><dt>{merkmalNamen[f]}</dt><dd>{merkmale[offen.slug][f]}</dd></div>)}<div><dt>Schriften</dt><dd>{offen.schriften}</dd></div><div><dt>Farben</dt><dd>{farben(offen)}</dd></div></dl></div></div>}
      </dialog>
      <dialog ref={vgl} className="gross dunkel" aria-label="Zwei Designs im Vergleich" onClose={() => setGegen(false)}>
        {gegen && zwei.length === 2 && <div className="gross-innen"><div className="gross-kopf"><div><h2>Zwei Designs im Vergleich</h2><p className="leise klein">Designkonzepte, erfundene Betriebe</p></div><div className="reihe">{wahl}<button type="button" className="knopf zweit klein-k" onClick={() => setPaar([paar[1], paar[0]])}>Seiten tauschen</button><button type="button" className="knopf zweit klein-k" onClick={() => vgl.current?.close()}>Schließen</button></div></div>
          <div className="gross-bild"><div className="gegen">{zwei.map((i) => <section key={i.slug} aria-label={i.name}><h3>{i.name}</h3><p className="leise klein">{bn(i.branche)}</p>
            <div className={`live-rahmen fenster${geraet === "m" ? " handy" : ""}`} tabIndex={0} role="group" aria-label={`${i.name}, ganze Seite zum Scrollen`}><Live slug={i.slug} mobil={geraet === "m"} /></div>
            <p className="reihe"><Link className="knopf klein-k" href={`/website-planen/?design=${i.slug}`}>Dieses Design übernehmen<span className="vh"> – {i.name}</span></Link>{herz(i)}</p></section>)}</div>
            <div className="tab-rahmen" tabIndex={0} role="region" aria-label="Unterschiede"><table className="gegen-tab"><caption className="vh">Unterschiede zwischen {zwei[0].name} und {zwei[1].name}</caption><thead><tr><th scope="col">Merkmal</th>{zwei.map((i) => <th scope="col" key={i.slug}>{i.name}</th>)}</tr></thead><tbody><tr><th scope="row">Stil</th>{zwei.map((i) => <td key={i.slug}>{stilNamen[i.stil]}</td>)}</tr>{felder.map((f) => <tr key={f}><th scope="row">{merkmalNamen[f]}</th>{zwei.map((i) => <td key={i.slug}>{merkmale[i.slug][f]}</td>)}</tr>)}<tr><th scope="row">Schriften</th>{zwei.map((i) => <td key={i.slug}>{i.schriften}</td>)}</tr><tr><th scope="row">Farben</th>{zwei.map((i) => <td key={i.slug}>{farben(i)}</td>)}</tr></tbody></table></div></div></div>}
      </dialog>
    </>
  );
}
