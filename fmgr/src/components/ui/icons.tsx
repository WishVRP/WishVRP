import type { SVGProps } from "react";
import type { Status } from "@/lib/check/types";
/** Eigene Linienicons. Gemeinsames Merkmal: die offene Kreiskontur aus dem Logo, Lücke oben rechts. */
const Ring = () => <path d="M28.6 8.2A17.5 17.5 0 1 0 39.8 19.4" />;
const paths = {
  analyse: <><path d="M15 29l5-6 4 4 9-11" /><path d="M33 22v-6h-6" /></>,
  technik: <><path d="M18 17l-6 7 6 7M30 17l6 7-6 7M26 15l-4 18" /></>,
  inhalte: <><path d="M15 18h12M15 24h18M15 30h14" /></>,
  ki: <><path d="M14 18h16v10H21l-5 5v-5h-2z" /><path d="M18 23h8" /></>,
  design: <><path d="M15 32l2-7L30 12l5 5-13 13zM27 15l5 5" /></>,
  messung: <><path d="M16 32v-6M24 32V20M32 32v-9M13 32h22" /></>,
} as const;
export type IconName = keyof typeof paths;
export function Icon({ name, ...p }: { name: IconName } & SVGProps<SVGSVGElement>) {
  return <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" aria-hidden="true" focusable="false" {...p}><Ring />{paths[name]}</svg>;
}
export function StatusIcon({ s }: { s: Status }) {
  const d = { erfuellt: "M5 10.5l3.2 3.2L15 6.8", offen: "M10 5v6M10 14.2v.6", manuell: "M7.3 7.6a2.8 2.8 0 1 1 3.7 2.8c-.7.3-1 .8-1 1.6M10 14.6v.3", unbekannt: "M6 10h.1M10 10h.1M14 10h.1", entfaellt: "M6 10h8" }[s];
  return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="10" cy="10" r="8.8" strokeWidth="1.5" /><path d={d} /></svg>;
}
