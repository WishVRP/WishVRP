import "server-only";
import { allDocs, type Doc } from "./content";
import { inhalt } from "./inhalte";
/** Beiträge aus dem Repository, überlagert von Status und Texten aus dem internen Bereich. */
export type Eigen = Omit<Doc, "path" | "bereich" | "words" | "intern">;
export async function alleBeitraege(): Promise<Doc[]> {
  const [status, eigene] = await Promise.all([inhalt<Record<string, Doc["status"]>>("artikelstatus"), inhalt<Eigen[]>("artikel")]);
  const fest = allDocs().map((d) => (status?.[d.path] ? { ...d, status: status[d.path] } : d)), belegt = new Set(fest.map((d) => d.path));
  const dazu = (eigene ?? []).map((e): Doc => ({ ...e, bereich: "wissen", path: `/wissen/${e.slug}/`, words: e.body.split(/\s+/).length, intern: true })).filter((d) => !belegt.has(d.path));
  return [...fest, ...dazu];
}
export const beitraege = async () => (await alleBeitraege()).filter((d) => d.status === "freigegeben");
export const beitrag = async (bereich: Doc["bereich"], slug: string) => (await alleBeitraege()).find((d) => d.bereich === bereich && d.slug === slug);
