import "server-only";
import { ulbrich } from "@/config/case-ulbrich";
import { ULBRICH, type Referenz } from "@/config/referenzen";
import { inhalt } from "./inhalte";
export const alleReferenzen = async () => (await inhalt<Referenz[]>("referenzen")) ?? [];
export const referenzen = async () => (await alleReferenzen()).filter((r) => r.sichtbar);
export const ulbrichSichtbar = async () => ulbrich.released && !((await inhalt<string[]>("referenzen-aus")) ?? []).includes(ULBRICH);
