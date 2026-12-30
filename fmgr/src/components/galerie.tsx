"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { branchen } from "@/config/branchen";
import { stilNamen, type Design, type Stil } from "@/config/designs";
import { entwurfBild } from "@/assets/entwuerfe";
import { melden } from "./melden";
import { Mockup } from "./mockup";
type Item = Pick<Design, "slug" | "name" | "branche" | "stil" | "idee">;
const MERK = "fmgr-favoriten", bn = (s: string) => branchen.find((b) => b.slug === s)?.name ?? s;
export function Galerie({ items }: { items: Item[] }) {
  const [b, setB] = useState(""), [s, setS] = useState(""), [nurFav, setNurFav] = useState(false), [fav, setFav] = useState<string[]>([]), [geraet, setGeraet] = useState<"d" | "m">("d"), [offen, setOffen] = useState<Item | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  /* eslint-disable react-hooks/set-state-in-effect -- Favoriten liegen nur im Browser */
  useEffect(() => { try { const f = JSON.parse(localStorage.getItem(MERK) ?? "[]") as unknown; if (Array.isArray(f)) setFav(f.filter((x): x is string => typeof x === "string")); } catch { /* keine */ } const q = new URLSearchParams(location.search).get("branche"); if (q && items.some((i) => i.branche === q)) setB(q); }, [items]);
  /* eslint-enable react-hooks/set-state-in-effect */
  const merke = (x: string) => setFav((f) => { const n = f.includes(x) ? f.filter((y) => y !== x) : [...f, x]; try { localStorage.setItem(MERK, JSON.stringify(n)); } catch { /* gilt dann nur bis zum Schließen */ } return n; });
  const da = items.filter((i) => (!b || i.branche === b) && (!s || i.stil === s) && (!nurFav || fav.includes(i.slug)));
  const zeige = (i: Item) => { setOffen(i); melden("design_offen"); requestAnimationFrame(() => dlg.current?.showModal()); };
  const nachbar = (r: number) => offen && zeige(da[(da.findIndex((x) => x.slug === offen.slug) + r + da.length) % da.length] ?? offen);
  const herz = (i: Item) => <button type="button" className="merken" aria-pressed={fav.includes(i.slug)} onClick={() => merke(i.slug)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20S4 15 4 9.200A4.200 4.200 0 0 1 12 7a4.200 4.200 0 0 1 8 2.200C20 15 12 20 12 20z" /></svg>{fav.includes(i.slug) ? "Gemerkt" : "Merken"}<span className="vh"> – {i.name}</span></button>;
  const wahl = <div className="umschalter" role="group" aria-label="Ansicht"><button type="button" aria-pressed={geraet === "d"} onClick={() => setGeraet("d")}>Desktop</button><button type="button" aria-pressed={geraet === "m"} onClick={() => setGeraet("m")}>Smartphone</button></div>;
  return (
    <>
      <div className="filter" style={{ marginBottom: "2.5rem" }}>
        <div className="reihe" style={{ alignItems: "end" }}><div className="feld" style={{ flex: "1 1 16rem", maxWidth: "24rem" }}><label htmlFor="g-b">Branche</label><select id="g-b" className="eingabe" value={b} onChange={(e) => setB(e.target.value)}><option value="">Alle Branchen</option>{items.map((i) => <option key={i.branche} value={i.branche}>{bn(i.branche)}</option>).sort((x, y) => bn(x.key!).localeCompare(bn(y.key!), "de"))}</select></div>{wahl}</div>
        <div className="chips" role="group" aria-label="Designrichtung"><button type="button" aria-pressed={!s} onClick={() => setS("")}>Alle Stile</button>{(Object.keys(stilNamen) as Stil[]).filter((x) => items.some((i) => i.stil === x)).map((x) => <button key={x} type="button" aria-pressed={s === x} onClick={() => setS(s === x ? "" : x)}>{stilNamen[x]}</button>)}{fav.length > 0 && <button type="button" aria-pressed={nurFav} onClick={() => setNurFav(!nurFav)}>Meine Favoriten ({fav.length})</button>}</div>
        <p role="status" className="leise">{da.length === 1 ? "1 Konzept" : `${da.length} Konzepte`}</p>
      </div>
      {da.length ? <ul className={`galerie${geraet === "m" ? " mobil" : ""}`}>{da.map((i) => (
        <li key={i.slug} className="gk"><button type="button" className="bild-knopf" onClick={() => zeige(i)} aria-label={`${i.name} groß ansehen`}><Mockup d={i} nur={geraet} /></button>
          <p className="demo-chip" style={{ justifySelf: "start" }}>Designkonzept {bn(i.branche)}</p><h2>{i.name}</h2><p className="leise">{stilNamen[i.stil]}. {i.idee}</p>
          <div className="reihe">{herz(i)}<button type="button" className="link-knopf" onClick={() => zeige(i)}>Vollbild<span className="vh"> – {i.name}</span></button></div>
          <p><Link className="pfeil-link" href={`/website-planen/?design=${i.slug}`}>So eine Website möchte ich<span className="vh"> – {i.name}</span></Link></p></li>))}</ul>
        : <div className="hinweis"><p>Dazu gibt es noch kein Konzept.</p><p><button type="button" className="link-knopf" onClick={() => { setB(""); setS(""); setNurFav(false); }}>Alle Konzepte zeigen</button></p></div>}
      <dialog ref={dlg} className="gross dunkel" aria-label={offen ? `Designkonzept ${offen.name}` : "Designkonzept"} onClose={() => setOffen(null)} onKeyDown={(e) => { if (e.key === "ArrowRight") nachbar(1); if (e.key === "ArrowLeft") nachbar(-1); }}>
        {offen && <div className="gross-innen"><div className="gross-kopf"><div><h2>{offen.name}</h2><p className="leise klein">Designkonzept, erfundener Betrieb. {bn(offen.branche)}</p></div><div className="reihe">{wahl}{da.length > 1 && <><button type="button" className="knopf zweit klein-k" onClick={() => nachbar(-1)}>Zurück</button><button type="button" className="knopf zweit klein-k" onClick={() => nachbar(1)}>Nächstes</button></>}<Link className="knopf klein-k" href={`/website-planen/?design=${offen.slug}`}>So eine Website möchte ich</Link><button type="button" className="knopf zweit klein-k" onClick={() => dlg.current?.close()}>Schließen</button></div></div>
          <div className="gross-bild">{/* eslint-disable-next-line @next/next/no-img-element -- ganze Seite, erst beim Öffnen geladen */}<img key={offen.slug + geraet} src={`/entwuerfe/voll/${offen.slug}-${geraet === "d" ? "desktop" : "mobil"}.webp`} alt={`Ganze Startseite des Konzepts ${offen.name}, ${geraet === "d" ? "Desktop" : "Smartphone"}`} style={{ width: "100%", maxWidth: geraet === "m" ? "26rem" : undefined, marginInline: "auto", borderRadius: 10, minHeight: "60vh", background: `#1c2536 url(${entwurfBild[offen.slug][geraet].blurDataURL ?? ""})` }} /></div></div>}
      </dialog>
    </>
  );
}
