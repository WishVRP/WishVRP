import { brancheName } from "@/config/branchen";
import { corePages } from "@/config/pages";
import { allDocs } from "./content";
/** Name und Art einer internen Seite für Linklisten. */
const kurz: Record<string, string> = { "/webdesign/": "Von der Skizze bis online", "/branchen/": "Seiten für Ihr Fach", "/website-planen/": "Umfang wählen, Preis sehen", "/arbeitsweise/": "So läuft ein Projekt ab", "/preise/": "Alle Festpreise", "/faq/": "Kurze Antworten", "/seo-check/": "Kostenlos, ohne Anmeldung", "/webdesign/beispiele/": "20 Designkonzepte", "/support/": "Freiwillige Hilfe nach der Übergabe", "/seo-geo-optimierung/": "Unser SEO-Angebot" };
export function linkInfo(path: string): { name: string; art: string } {
  const c = corePages.find((x) => x.path === path);
  if (c) return { name: c.name, art: c.group === "werkzeug" ? "Werkzeug" : kurz[c.path] ?? ({ kaufen: "Leistung", lernen: "Ratgeber", vergleichen: "Entscheidungshilfe", "direkt testen": "Zum Ausprobieren" } as Record<string, string>)[c.intent] ?? "FMGR" };
  const b = /^\/branchen\/([a-z-]+)\/$/.exec(path)?.[1], bn = b && brancheName(b);
  if (bn) return { name: `Website für ${bn}`, art: "Branche" };
  const d = allDocs().find((x) => x.path === path);
  if (!d) throw new Error(`Interner Link ohne Ziel: ${path}`);
  return { name: d.h1, art: d.art };
}
