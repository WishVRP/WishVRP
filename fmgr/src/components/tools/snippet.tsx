"use client";
import { useEffect, useState } from "react";
import { CopyButton, Small } from "./shared";
const demo = { t: "Schmiedekurs zu zweit – Ablauf, Termine und Preis", d: "An einem Tag schmieden Sie zu zweit Ihr eigenes Messer. Acht Stunden, Material inklusive, keine Vorkenntnisse nötig. Freie Termine ansehen.", u: "musterschmiede.example/kurse/zu-zweit/" };
const width = (s: string, font: string) => { const c = document.createElement("canvas").getContext("2d"); if (!c) return 0; c.font = font; return Math.round(c.measureText(s).width); };
const hints = (t: string, d: string) => {
  const h: string[] = [];
  if (t && /^(willkommen|start(seite)?|home)\b/i.test(t.trim())) h.push("Der Titel beginnt mit einem Platzhalter. Nennen Sie zuerst die Leistung.");
  if (t && t === t.toUpperCase() && /[A-ZÄÖÜ]{4}/.test(t)) h.push("Durchgehende Großbuchstaben sind schwer zu lesen.");
  if (/(.{4,})\1/i.test(t.replace(/\W+/g, " ")) || new Set(t.toLowerCase().match(/\p{L}{4,}/gu)).size < (t.match(/\p{L}{4,}/gu)?.length ?? 0)) h.push("Ein Wort steht mehrfach im Titel.");
  if (d && !/[.!?]/.test(d)) h.push("Die Beschreibung ist kein ganzer Satz. Eine Stichwortliste überzeugt selten.");
  if (d && t && d.toLowerCase().startsWith(t.toLowerCase().slice(0, 20))) h.push("Die Beschreibung wiederholt den Titel. Nutzen Sie den Platz für eine neue Angabe.");
  return h;
};
export function SnippetTool() {
  const [v, setV] = useState(demo), [mobil, setMobil] = useState(true), [w, setW] = useState([0, 0]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- Textbreite lässt sich erst im Browser messen
  useEffect(() => setW([width(v.t, "20px arial"), width(v.d, "14px arial")]), [v.t, v.d]);
  const crumb = v.u.replace(/^https?:\/\//, "").split(/[?#]/)[0].split("/").filter(Boolean), tMax = mobil ? 640 : 600, dMax = mobil ? 720 : 960, h = hints(v.t, v.d);
  const set = (k: keyof typeof demo) => (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value });
  return (
    <div className="werkzeug">
      <form onSubmit={(e) => e.preventDefault()}>
        <div className="feld"><label htmlFor="s-t">Seitentitel</label><input id="s-t" className="eingabe" value={v.t} onChange={set("t")} aria-describedby="s-th" /><p className="hilfe" id="s-th">{v.t.length} Zeichen, etwa {w[0]} Pixel breit</p></div>
        <div className="feld"><label htmlFor="s-d">Beschreibung</label><textarea id="s-d" className="eingabe" value={v.d} onChange={set("d")} aria-describedby="s-dh" /><p className="hilfe" id="s-dh">{v.d.length} Zeichen, etwa {w[1]} Pixel breit</p></div>
        <div className="feld"><label htmlFor="s-u">Adresse</label><input id="s-u" className="eingabe" value={v.u} onChange={set("u")} inputMode="url" /></div>
        <div className="reihe"><Small onClick={() => setV({ t: "", d: "", u: "" })}>Leeren</Small><Small onClick={() => setV(demo)}>Beispiel laden</Small></div>
      </form>
      <div className="aus">
        <div className="umschalter" role="group" aria-label="Gerät"><button type="button" aria-pressed={mobil} onClick={() => setMobil(true)}>Smartphone</button><button type="button" aria-pressed={!mobil} onClick={() => setMobil(false)}>Desktop</button></div>
        <div className="treffer" style={{ maxWidth: mobil ? "24rem" : undefined, padding: "1.2rem" }}><div className="tr-kopf"><span className="tr-icon" aria-hidden="true">{(crumb[0] ?? "?")[0].toUpperCase()}</span><span>{crumb[0] || "ihre-firma.de"}<br /><span className="tr-pfad">{crumb.join(" › ") || "ihre-firma.de"}</span></span></div><p className="tr-titel">{v.t || "Ohne Titel wählt die Suchmaschine selbst"}</p><p className="tr-text">{v.d || "Ohne Beschreibung zeigt die Suchmaschine einen Ausschnitt der Seite."}</p></div>
        <div aria-live="polite" className="stapel">
          <p className="klein">{w[0] > tMax ? `Der Titel ist mit ${w[0]} Pixeln recht breit und kann gekürzt werden. Das Wichtigste gehört nach vorn.` : "Der Titel passt in unsere Vorschau."} {w[1] > dMax ? "Die Beschreibung kann ebenfalls gekürzt erscheinen." : ""}</p>
          {h.length > 0 && <ul className="liste klein">{h.map((x) => <li key={x}>{x}</li>)}</ul>}
        </div>
        <div className="reihe"><CopyButton label="Titel und Beschreibung kopieren" text={`${v.t}\n${v.d}`} /><CopyButton label="Als HTML kopieren" text={`<title>${esc(v.t)}</title>\n<meta name="description" content="${esc(v.d)}">`} /></div>
      </div>
    </div>
  );
}
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
