/** Prüft, ob alles für den Livebetrieb vorliegt. Endet mit Fehler, solange etwas fehlt. */
import fs from "node:fs";
import { goLiveGaps, site } from "../src/config/site";
import { allDocs, editorialWarnings } from "../src/lib/content";
import { corePages } from "../src/config/pages";
const gaps = goLiveGaps();
if (site.mode !== "live") gaps.push("SITE_MODE steht nicht auf live");
const w = editorialWarnings(allDocs(), undefined, corePages.map((p) => p.path));
for (const x of w) gaps.push(`Redaktion: ${x.path}: ${x.text}`);
const signed = new Set(fs.readFileSync("docs/seo/freigaben.csv", "utf8").split("\n").slice(1).map((l) => l.split(";")[1]));
const open = allDocs().filter((d) => d.status === "freigegeben" && !signed.has(`${d.bereich}/${d.slug}`)).length;
if (open) gaps.push(`${open} Beiträge ohne dokumentierte Abnahme durch einen Menschen (npm run redaktion -- freigeben …)`);
if (gaps.length) { console.log(`Noch ${gaps.length} offene Punkte:\n- ${gaps.join("\n- ")}`); process.exit(1); }
console.log("Alle automatisch prüfbaren Voraussetzungen sind erfüllt. Rechtsprüfung und Freigabe bleiben Sache des Betreibers.");
