import { brancheName } from "@/config/branchen";
import { corePages } from "@/config/pages";
import { allDocs } from "./content";
/** Name und Art einer internen Seite für Linklisten. */
export function linkInfo(path: string): { name: string; art: string } {
  const c = corePages.find((x) => x.path === path);
  if (c) return { name: c.name, art: c.group === "werkzeug" ? "Werkzeug" : ({ kern: "Leistung und Information" } as Record<string, string>)[c.group] ?? "FMGR" };
  const b = /^\/branchen\/([a-z-]+)\/$/.exec(path)?.[1], bn = b && brancheName(b);
  if (bn) return { name: `Website für ${bn}`, art: "Branche" };
  const d = allDocs().find((x) => x.path === path);
  if (!d) throw new Error(`Interner Link ohne Ziel: ${path}`);
  return { name: d.h1, art: d.art };
}
