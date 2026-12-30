import Link from "next/link";
import type { ReactNode } from "react";
import { einsetzen, type Katalog } from "@/config/katalog";
/** Text aus Datendateien: ersetzt {preis}-Platzhalter und wandelt [Text](/pfad/) in Links um. */
export function rich(k: Katalog, t: string): ReactNode {
  const s = einsetzen(k, t).split(/(\[[^\]]+\]\([^)]+\))/g);
  return s.length === 1 ? s[0] : s.map((x, i) => { const m = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(x); return m ? <Link key={i} href={m[2]}>{m[1]}</Link> : x; });
}
export const klar = (k: Katalog, t: string) => einsetzen(k, t).replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
