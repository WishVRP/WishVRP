/** Schreibt die interne Seitenübersicht als Markdown-Tabelle in FMGR-SEO-PREPARATION.md. Aufruf: npm run seitenliste */
import fs from "node:fs";
import { pool } from "../src/lib/db";
import { seitenliste } from "../src/lib/seitenliste";
async function los() {
  const s = await seitenliste(), datei = "FMGR-SEO-PREPARATION.md", alt = fs.readFileSync(datei, "utf8"), marke = "<!-- seitenliste -->";
  const tab = ["| Adresse | Art | Thema | Suche | Stand | Bearbeitung |", "|---|---|---|---|---|---|", ...s.map((x) => `| \`${x.path}\` | ${x.art} | ${x.thema.replace(/\|/g, "/")} | ${x.index ? "ja" : "nein"} | ${x.stand} | ${x.status} |`)].join("\n");
  fs.writeFileSync(datei, `${alt.split(marke)[0]}${marke}\n${s.length} Adressen, davon ${s.filter((x) => x.index).length} für Suchmaschinen vorgesehen.\n\n${tab}\n`);
  console.log(`${s.length} Adressen geschrieben`); await pool.end();
}
void los();
