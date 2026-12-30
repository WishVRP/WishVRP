import { corePages } from "@/config/pages";
import { branchenSeiten } from "@/config/branchen-seiten";
import { beitraege } from "./artikel";
export type Entry = { path: string; updated: string };
/** Nur freigegebene, indexierbare Seiten. Änderungsdatum stammt aus Seitenliste und Beiträgen. */
export async function entries(): Promise<Record<string, Entry[]>> {
  const c = (g: string) => corePages.filter((p) => p.index && p.group === g).map((p) => ({ path: p.path, updated: p.updated }));
  const d = await beitraege(), stand = corePages.find((p) => p.path === "/branchen/")!.updated;
  return { kernseiten: c("kern"), werkzeuge: c("werkzeug"), wissen: d.filter((x) => x.bereich === "wissen").map((x) => ({ path: x.path, updated: x.stand })), branchen: branchenSeiten.filter((b) => b.status === "freigegeben").map((b) => ({ path: `/branchen/${b.slug}/`, updated: stand })) };
}
export const xml = (body: string) => new Response(`<?xml version="1.0" encoding="UTF-8"?>\n${body}\n`, { headers: { "content-type": "application/xml; charset=utf-8" } });
