"use client";
import { useState } from "react";
import { checkJsonLd } from "@/lib/tools/jsonld";
import { CopyButton, Small } from "./shared";
const bad = `{\n  "@context": "https://schema.org",\n  "@type": "LocalBusiness",\n  "name": "Musterschmiede",\n  "telephone": "+49 0000 000000",\n}`;
export function JsonLdTool() {
  const [v, setV] = useState(bad), r = checkJsonLd(v);
  return (
    <div className="werkzeug">
      <form onSubmit={(e) => e.preventDefault()}>
        <div className="feld"><label htmlFor="j-c">JSON-LD oder ganzer Script-Block</label><textarea id="j-c" className="eingabe" style={{ fontFamily: "ui-monospace, monospace", fontSize: ".9375rem", minHeight: "20rem" }} value={v} onChange={(e) => setV(e.target.value.slice(0, 200000))} spellCheck={false} /></div>
        <div className="reihe"><Small onClick={() => setV("")}>Leeren</Small><Small onClick={() => setV(bad)}>Fehlerhaftes Beispiel laden</Small></div>
      </form>
      <div className="aus" aria-live="polite">
        {!r.ok ? <><h2 style={{ fontSize: "1.6rem" }}>{v.trim() ? r.line ? `Fehler in Zeile ${r.line}` : "Fehler gefunden" : "Noch nichts zu prüfen"}</h2><p>{r.message}</p>{r.excerpt && <pre tabIndex={0}>{r.excerpt}</pre>}</> : <>
          <h2 style={{ fontSize: "1.6rem" }}>Die Syntax ist gültig</h2>
          <p>{r.types.length ? `Gefundene Typen: ${r.types.join(", ")}` : "Es wurde kein Typ gefunden."}</p>
          {r.notes.length > 0 && <><h3 style={{ fontSize: "1.1rem" }}>Hinweise</h3><ul className="liste">{r.notes.map((n) => <li key={n}>{n}</li>)}</ul></>}
          <pre tabIndex={0}>{r.formatted}</pre><div className="reihe"><CopyButton text={r.formatted} label="Formatierten Code kopieren" /></div></>}
      </div>
    </div>
  );
}
