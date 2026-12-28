"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
type Item = { path: string; h: string; k: string; art: string; thema: string; such: string };
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/ß/g, "ss");
export function Library({ items }: { items: Item[] }) {
  const [q, setQ] = useState(""), [t, setT] = useState(""), [alle, setAlle] = useState(false);
  const kurz = !alle && !q && !t;
  const themen = [...new Set(items.map((i) => i.thema))];
  const hits = useMemo(() => {
    const w = norm(q).split(/\s+/).filter(Boolean);
    return items.filter((i) => (!t || i.thema === t)).map((i) => { const h = norm(i.h), a = norm(`${i.h} ${i.k} ${i.such} ${i.thema}`); return { i, n: w.every((x) => a.includes(x)) ? w.filter((x) => h.includes(x)).length : -1 }; }).filter((x) => x.n >= 0).sort((a, b) => b.n - a.n).map((x) => x.i);
  }, [items, q, t]);
  return (
    <>
      <div className="filter">
        <div className="feld" style={{ maxWidth: "34rem" }}><label htmlFor="wissen-suche">Thema suchen</label><input id="wissen-suche" type="search" className="eingabe" value={q} onChange={(e) => setQ(e.target.value)} placeholder="z. B. Weiterleitung oder Klickrate" /></div>
        <div className="chips" role="group" aria-label="Nach Thema filtern"><button type="button" aria-pressed={!t} onClick={() => setT("")}>Alle</button>{themen.map((x) => <button key={x} type="button" aria-pressed={t === x} onClick={() => setT(t === x ? "" : x)}>{x}</button>)}</div>
        <p role="status" className="leise">{hits.length === 1 ? "1 Treffer" : `${hits.length} Treffer`}</p>
      </div>
      {hits.length ? <><noscript><style>{".beitraege > li[hidden] { display: block !important; }"}</style></noscript><ul className="beitraege">{hits.map((i, n) => <li key={i.path} hidden={kurz && n >= 12}><Link href={i.path}><span className="art">{i.art}</span><h3>{i.h}</h3><p className="leise">{i.k}</p></Link></li>)}</ul>{kurz && hits.length > 12 && <p style={{ marginTop: "2rem" }}><button type="button" className="knopf zweit" onClick={() => setAlle(true)}>Alle {hits.length} anzeigen</button></p>}</> : <p>Dazu haben wir noch nichts geschrieben. Versuchen Sie ein allgemeineres Wort oder <Link href="/kontakt/">schlagen Sie uns das Thema vor</Link>.</p>}
    </>
  );
}
