"use client";
import { useState } from "react";
import { analyse, parseRows, toApache, toCsv, toNginx } from "@/lib/tools/redirects";
import { CopyButton, DownloadButton, Small } from "./shared";
const demo = "/kurse-alt/ ; /kurse/\n/kurs-messer.html ; /kurse-alt/\n/gutschein.php ; /gutscheine/\n/news/2019/ ; /";
const formats = { CSV: toCsv, Apache: toApache, nginx: toNginx };
export function RedirectTool() {
  const [v, setV] = useState(demo), [f, setF] = useState<keyof typeof formats>("CSV");
  const rows = parseRows(v), { issues, clean } = analyse(rows), errors = issues.filter((i) => i.level === "fehler").length, out = clean.length ? formats[f](clean) : "";
  return (
    <div className="werkzeug">
      <form onSubmit={(e) => e.preventDefault()}>
        <div className="feld"><label htmlFor="r-t">Alte und neue Adressen</label><p className="hilfe" id="r-h">Eine Zuordnung je Zeile, getrennt durch Semikolon, Komma, Tabulator oder Pfeil. Aus einer Tabelle können Sie zwei Spalten einfügen.</p><textarea id="r-t" aria-describedby="r-h" className="eingabe" style={{ minHeight: "16rem", fontFamily: "ui-monospace, monospace", fontSize: ".9375rem" }} value={v} onChange={(e) => setV(e.target.value.slice(0, 400000))} spellCheck={false} /></div>
        <div className="reihe"><Small onClick={() => setV("")}>Leeren</Small><Small onClick={() => setV(demo)}>Beispiel laden</Small></div>
      </form>
      <div className="aus">
        <div aria-live="polite" className="stapel"><h2 style={{ fontSize: "1.6rem" }}>{!rows.length ? "Noch keine Zeilen" : errors ? `${errors} Fehler in ${rows.length} Zeilen` : `${rows.length} Zeilen ohne Fehler`}</h2>
          {issues.length > 0 && <ul className="liste">{issues.slice(0, 50).map((i, k) => <li key={k}><strong>Zeile {i.row}, {i.level === "fehler" ? "Fehler" : "Hinweis"}:</strong> {i.text}</li>)}</ul>}</div>
        {out && <><div className="umschalter" role="group" aria-label="Format">{(Object.keys(formats) as (keyof typeof formats)[]).map((k) => <button key={k} type="button" aria-pressed={f === k} onClick={() => setF(k)}>{k}</button>)}</div>
          <pre tabIndex={0}>{out}</pre>{errors > 0 && <p className="leise klein">Fehlerhafte Zeilen sind nicht enthalten.</p>}
          <div className="reihe"><CopyButton text={out} /><DownloadButton text={out} name={f === "CSV" ? "weiterleitungsplan.csv" : `weiterleitungen-${f.toLowerCase()}.txt`} type={f === "CSV" ? "text/csv" : "text/plain"} label="Datei sichern" /></div>
          {f !== "CSV" && <p className="leise klein">Testen Sie die Regeln zuerst in einer Testumgebung. Legen Sie vorher eine Sicherung der Serverkonfiguration an.</p>}</>}
      </div>
    </div>
  );
}
