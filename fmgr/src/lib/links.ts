import { corePages } from "@/config/pages";
import { allDocs } from "./content";
/** Name und Art einer internen Seite für Linklisten. */
export function linkInfo(path: string): { name: string; art: string } {
  const c = corePages.find((x) => x.path === path);
  if (c) return { name: c.name, art: c.group === "werkzeug" ? "Werkzeug" : "FMGR" };
  const d = allDocs().find((x) => x.path === path);
  if (!d) throw new Error(`Interner Link ohne Ziel: ${path}`);
  return { name: d.h1, art: d.art };
}
