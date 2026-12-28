"use client";
import { useState } from "react";
import { CopyButton, DownloadButton, Small } from "./shared";
const fields = [
  ["thema", "Um welche Leistung oder Frage geht es?", "Schmiedekurs zu zweit"], ["wer", "Wer sucht danach?", "Paare und Freunde, die ein gemeinsames Erlebnis verschenken wollen"],
  ["fragen", "Welche drei Fragen haben diese Menschen? Eine je Zeile", "Wie lange dauert der Kurs?\nBrauchen wir Vorkenntnisse?\nKönnen wir den Termin verschieben?"],
  ["fakten", "Welche Fakten müssen stehen? Preis, Dauer, Ort", "8 Stunden, Material inklusive, Preis je Paar"], ["beleg", "Womit belegen Sie das? Foto, Ablauf, Beispiel", "Fotos vom letzten Kurs, Stundenplan"],
  ["nicht", "Was gehört nicht auf diese Seite?", "Einzelkurse, Firmenveranstaltungen"], ["schritt", "Was soll danach passieren?", "Freien Termin auswählen"],
] as const;
const intents = { kaufen: ["Kaufen oder buchen", "Angebot, Preis und nächster Schritt stehen im ersten Bildschirm."], vergleichen: ["Vergleichen", "Unterschiede und Auswahlhilfe zuerst, dann das eigene Angebot."], lernen: ["Etwas verstehen", "Kurze Antwort zuerst, danach Schritte und Beispiel."], vorort: ["Jemanden in der Nähe finden", "Einsatzgebiet, Telefonnummer und Öffnungszeiten zuerst."] } as const;
type V = Record<(typeof fields)[number][0], string> & { absicht: keyof typeof intents };
const demo = Object.fromEntries([...fields.map(([k, , d]) => [k, d]), ["absicht", "kaufen"]]) as V, leer = Object.fromEntries([...fields.map(([k]) => [k, ""]), ["absicht", "kaufen"]]) as V;
export const briefingText = (v: V) => {
  const q = v.fragen.split("\n").map((x) => x.trim()).filter(Boolean), or = (s: string) => s.trim() || "noch offen";
  return `# SEO-Briefing: ${or(v.thema)}\n\nZielgruppe: ${or(v.wer)}\nSuchabsicht: ${intents[v.absicht][0]}\nAufbau: ${intents[v.absicht][1]}\n\n## Entwurf für den Seitentitel\n${v.thema.trim() ? `${v.thema.trim()} – ${v.absicht === "lernen" ? "kurz erklärt" : v.absicht === "vergleichen" ? "Unterschiede und Preise" : v.absicht === "vorort" ? "Leistung und Einsatzgebiet" : "Ablauf, Termine und Preis"}` : "noch offen"}\n\n## Hauptüberschrift\n${or(v.thema)}\n\n## Fragen als Zwischenüberschriften\n${q.length ? q.map((x) => `- ${x}`).join("\n") : "- noch offen"}\n\n## Pflichtangaben\n${or(v.fakten)}\n\n## Belege\n${or(v.beleg)}\n\n## Gehört nicht auf die Seite\n${or(v.nicht)}\n\n## Nächster Schritt für Besucher\n${or(v.schritt)}\n\n## Vor dem Veröffentlichen\n- Gibt es schon eine Seite mit derselben Aufgabe? Dann diese verbessern.\n- Stimmen Preis und Fakten mit Angebot und Unternehmensprofil überein?\n- Führen mindestens zwei vorhandene Seiten hierher?\n- Hat jemand mitgelesen, der das Thema nicht kennt?\n`;
};
export function BriefingTool() {
  const [v, setV] = useState<V>(demo), out = briefingText(v), open = fields.filter(([k]) => !v[k].trim()).length;
  return (
    <div className="werkzeug">
      <form onSubmit={(e) => e.preventDefault()}>
        {fields.slice(0, 2).map(F)}
        <div className="feld"><label htmlFor="b-a">Was will die Person tun?</label><select id="b-a" className="eingabe" value={v.absicht} onChange={(e) => setV({ ...v, absicht: e.target.value as V["absicht"] })}>{Object.entries(intents).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</select></div>
        {fields.slice(2).map(F)}
        <div className="reihe"><Small onClick={() => setV(leer)}>Leeren</Small><Small onClick={() => setV(demo)}>Beispiel laden</Small></div>
      </form>
      <div className="aus"><p role="status">{open ? `${open} von 8 Fragen sind noch offen. Lücken stehen im Text als „noch offen“.` : "Alle acht Fragen sind beantwortet."}</p><pre tabIndex={0}>{out}</pre><div className="reihe"><CopyButton text={out} label="Briefing kopieren" /><DownloadButton text={out} name="seo-briefing.md" type="text/markdown" label="Datei sichern" /></div></div>
    </div>
  );
  function F([k, l]: (typeof fields)[number]) { return <div className="feld" key={k}><label htmlFor={`b-${k}`}>{l}</label>{k === "fragen" ? <textarea id={`b-${k}`} className="eingabe" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} /> : <input id={`b-${k}`} className="eingabe" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />}</div>; }
}
