import { corePages } from "@/config/pages";
import { published } from "./content";
export type Entry = { path: string; updated: string };
/** Nur freigegebene, indexierbare Seiten. Änderungsdatum stammt aus Seitenliste und Beiträgen. */
export function entries(): Record<string, Entry[]> {
  const c = (g: string) => corePages.filter((p) => p.index && p.group === g).map((p) => ({ path: p.path, updated: p.updated }));
  const d = (b: string) => published().filter((x) => x.bereich === b).map((x) => ({ path: x.path, updated: x.stand }));
  return { kernseiten: c("kern"), werkzeuge: c("werkzeug"), wissen: d("wissen"), branchen: d("branchen") };
}
export const xml = (body: string) => new Response(`<?xml version="1.0" encoding="UTF-8"?>\n${body}\n`, { headers: { "content-type": "application/xml; charset=utf-8" } });
