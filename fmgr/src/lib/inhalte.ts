import "server-only";
import { revalidatePath, unstable_cache, updateTag } from "next/cache";
import { cache } from "react";
import { abPreis, euro, mitPflege, type Katalog, type Pflege } from "@/config/katalog";
import { q } from "./db";

const lesen = async () => Object.fromEntries((await q<{ key: string; value: unknown }>("select key,value from inhalte")).map((r) => [r.key, r.value])) as Record<string, unknown>;
const gemerkt = unstable_cache(lesen, ["inhalte"], { tags: ["inhalte"], revalidate: 300 });
/** Im internen Bereich gepflegte Inhalte. Ohne Datenbank (z. B. beim Bauen) gelten die Vorgaben aus dem Code. */
export const inhalte = cache(async (): Promise<Record<string, unknown>> => { try { return await gemerkt(); } catch { try { return await lesen(); } catch { return {}; } } });
export const inhalt = async <T,>(key: string) => (await inhalte())[key] as T | undefined;
export const getKatalog = async (): Promise<Katalog> => mitPflege(await inhalt<Pflege>("katalog"));
export const checkPreise = async () => { const k = await getKatalog(); return { seo: euro(k.leistungen.seo.cents), seoSeiten: k.leistungen.seo.seiten, ab: euro(abPreis(k)) }; };
/** Für Geschäftsvorgänge: immer frisch und nie stillschweigend mit Vorgaben, falls die Datenbank fehlt. */
export const katalogFrisch = async (): Promise<Katalog> => mitPflege((await q<{ value: Pflege }>("select value from inhalte where key='katalog'"))[0]?.value);
export async function speichereInhalt(key: string, value: unknown, von: string) {
  if (value === null) await q("delete from inhalte where key=$1", [key]);
  else await q("insert into inhalte(key,value,updated_by) values ($1,$2,$3) on conflict (key) do update set value=excluded.value, updated_at=now(), updated_by=excluded.updated_by", [key, JSON.stringify(value), von]);
  updateTag("inhalte"); revalidatePath("/", "layout");
}
