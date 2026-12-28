"use client";
import { useState } from "react";
import { CopyButton, Small } from "./shared";
const kinds = { info: "Es zeigt etwas Wichtiges: Produkt, Person, Ergebnis, Ort", link: "Es ist ein Link oder Knopf", text: "Es enthält Text oder ein Diagramm", deko: "Es schmückt nur" } as const;
type K = keyof typeof kinds;
const rec: Record<K, string> = { info: "Beschreiben Sie in einem Satz, was zu sehen ist und warum es hier steht.", link: "Nennen Sie das Ziel oder die Aktion. „Warenkorb öffnen“ ist besser als „Einkaufswagen-Symbol“.", text: "Geben Sie den Text wieder. Bei Diagrammen: Kernaussage in den Alt-Text, Zahlen als Tabelle darunter.", deko: 'Setzen Sie ein leeres Attribut: alt="". Vorleseprogramme überspringen das Bild dann.' };
export function altHints(t: string, k: K, nearby: boolean): string[] {
  const s = t.trim(), h: string[] = [];
  if (k === "deko") return s ? ["Bei Schmuckbildern lassen Sie den Text weg."] : [];
  if (nearby && k === "info") h.push("Der Inhalt steht bereits direkt daneben. Dann genügt oft ein leeres alt=\"\". Entscheiden Sie, ob das Bild etwas hinzufügt.");
  if (!s) return [...h, "Schreiben Sie zuerst einen Text."];
  if (/^(bild|foto|grafik|abbildung|image)\b/i.test(s)) h.push("„Bild von“ ist überflüssig. Vorleseprogramme sagen das bereits an.");
  if (/\.(jpe?g|png|webp|gif|svg)$|^(img|dsc)[_-]?\d+/i.test(s)) h.push("Das ist ein Dateiname. Er hilft niemandem.");
  if (s.length > 160) h.push(`${s.length} Zeichen sind viel. Ausführliches gehört in den Text neben dem Bild.`);
  if (s.split(/\s+/).length < 3 && k === "info") h.push("Sehr knapp. Was ist das Besondere an diesem Bild?");
  if ((s.match(/,/g)?.length ?? 0) >= 4 && !/[.!?]/.test(s)) h.push("Das liest sich wie eine Liste von Suchbegriffen. Schreiben Sie einen normalen Satz.");
  return h;
}
export function AltTool() {
  const [k, setK] = useState<K>("info"), [near, setNear] = useState(false), [t, setT] = useState("Foto Messer handgemacht, Damast, Schmied, Kochmesser, Messer kaufen");
  const h = altHints(t, k, near), code = `alt="${k === "deko" ? "" : t.trim().replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"`;
  return (
    <div className="werkzeug">
      <form onSubmit={(e) => e.preventDefault()}>
        <fieldset className="wahl"><legend>1. Welche Aufgabe hat das Bild?</legend>{(Object.keys(kinds) as K[]).map((x) => <label key={x}><input type="radio" name="art" checked={k === x} onChange={() => setK(x)} />{kinds[x]}</label>)}</fieldset>
        <fieldset className="wahl"><legend>2. Steht der Inhalt schon im Text daneben?</legend><label><input type="checkbox" checked={near} onChange={(e) => setNear(e.target.checked)} />Ja, wörtlich oder fast wörtlich</label></fieldset>
        <div className="feld"><label htmlFor="a-t">3. Ihr Alt-Text</label><textarea id="a-t" className="eingabe" value={t} onChange={(e) => setT(e.target.value)} /></div>
        <div className="reihe"><Small onClick={() => { setT(""); setK("info"); setNear(false); }}>Leeren</Small><Small onClick={() => { setK("info"); setNear(false); setT("Andrea Muster hält ein frisch geschmiedetes Kochmesser mit Walnussgriff ins Licht"); }}>Gutes Beispiel laden</Small></div>
      </form>
      <div className="aus" aria-live="polite"><h2 style={{ fontSize: "1.6rem" }}>Empfehlung</h2><p>{rec[k]}</p>{h.length ? <ul className="liste">{h.map((x) => <li key={x}>{x}</li>)}</ul> : <p><strong>Keine Auffälligkeiten.</strong> Ob der Text zum Bild passt, sehen nur Sie.</p>}<pre tabIndex={0}>{code}</pre><div className="reihe"><CopyButton text={code} label="Attribut kopieren" /></div></div>
    </div>
  );
}
