/** Redaktion auf der Kommandozeile: liste | pruefen | status <bereich/datei> <entwurf|pruefung> | freigeben <bereich/datei> --von "Name" */
import fs from "node:fs";
import { corePages } from "../src/config/pages";
import { allDocs, editorialWarnings } from "../src/lib/content";
const [cmd = "liste", key, arg] = process.argv.slice(2);
const docs = allDocs();
if (cmd === "liste") for (const d of docs) console.log(`${d.status.padEnd(12)} ${d.stand}  prüfen bis ${d.pruefen_bis}  ${d.bereich}/${d.slug}`);
else if (cmd === "pruefen") { const w = editorialWarnings(docs, undefined, corePages.map((p) => p.path)); w.forEach((x) => console.log(`${x.path}: ${x.text}`)); console.log(`${docs.length} Beiträge, ${w.length} Hinweise`); process.exitCode = w.length ? 1 : 0; }
else if (cmd === "status" || cmd === "freigeben") {
  const file = `content/${key}.mdx`, von = process.argv[process.argv.indexOf("--von") + 1];
  if (!key || !/^(wissen|branchen)\/[a-z0-9-]+$/.test(key) || !fs.existsSync(file)) { console.error("Beitrag nicht gefunden. Beispiel: wissen/alt-texte"); process.exit(1); }
  const next = cmd === "freigeben" ? "freigegeben" : arg;
  if (!["entwurf", "pruefung", "freigegeben"].includes(next ?? "") || (cmd === "status" && next === "freigegeben")) { console.error("Status: entwurf oder pruefung. Zum Freigeben den Befehl freigeben nutzen."); process.exit(1); }
  if (cmd === "freigeben" && (!process.argv.includes("--von") || !von)) { console.error('Bitte angeben, wer sachlich geprüft hat: --von "Name"'); process.exit(1); }
  fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace(/^status: .*$/m, `status: ${next}`));
  if (cmd === "freigeben") fs.appendFileSync("docs/seo/freigaben.csv", `${new Date().toISOString().slice(0, 10)};${key};${von.replace(/[;\r\n]/g, " ")}\n`);
  console.log(`${key} steht jetzt auf ${next}. Sichtbar wird das nach dem nächsten Build.`);
} else { console.error("Befehle: liste, pruefen, status, freigeben"); process.exit(1); }
