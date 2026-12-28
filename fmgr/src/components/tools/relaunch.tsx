"use client";
import { useEffect, useState } from "react";
import { relaunch, relaunchCount } from "@/lib/tools/checklist";
import { CopyButton, DownloadButton, Small } from "./shared";
const KEY = "fmgr-relaunch";
export function RelaunchTool() {
  const [done, setDone] = useState<string[]>([]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- gespeicherter Stand liegt nur im Browser
  useEffect(() => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? "[]"); if (Array.isArray(v)) setDone(v.filter((x) => typeof x === "string")); } catch { /* ohne Speicher */ } }, []);
  const save = (d: string[]) => { setDone(d); try { if (d.length) localStorage.setItem(KEY, JSON.stringify(d)); else localStorage.removeItem(KEY); } catch { /* ohne Speicher */ } };
  const all = relaunch.flatMap((p) => p.items.map(([t]) => t)), n = all.filter((t) => done.includes(t)).length;
  const text = relaunch.map((p) => `${p.phase}\n${p.items.map(([t, h]) => `[${done.includes(t) ? "x" : " "}] ${t}\n    ${h}`).join("\n")}`).join("\n\n") + `\n\nStand: ${n} von ${relaunchCount} erledigt\n`;
  return (
    <div>
      <div className="liste-stand"><p role="status"><span className="gross-zahl">{n}</span> von {relaunchCount} erledigt</p><div className="reihe"><CopyButton text={text} label="Liste kopieren" /><DownloadButton text={text} name="relaunch-checkliste.txt" label="Als Textdatei sichern" /><Small onClick={() => window.print()}>Drucken</Small><Small onClick={() => save([])}>Zurücksetzen</Small><Small onClick={() => save(all.slice(0, 5))}>Beispielstand laden</Small></div></div>
      {relaunch.map((p) => <fieldset key={p.phase} className="phase"><legend><h2>{p.phase}</h2></legend><ul className="check-liste">{p.items.map(([t, h]) => <li key={t}><label><input type="checkbox" checked={done.includes(t)} onChange={() => save(done.includes(t) ? done.filter((x) => x !== t) : [...done, t])} /><span><strong>{t}</strong><br /><span className="leise">{h}</span></span></label></li>)}</ul></fieldset>)}
      <p className="leise klein">Ihr Stand bleibt in diesem Browser gespeichert. Wir erhalten ihn nicht. „Zurücksetzen“ löscht ihn.</p>
    </div>
  );
}
