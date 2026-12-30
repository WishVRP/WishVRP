import type { SVGProps } from "react";
/** Weitere Linienicons im selben Raster wie icons.tsx. */
const pfade = {
  neu: "M9 12h30v24H9zM9 19h30M13 15.5h.1M17 15.5h.1M24 24v7M20.5 27.5h7", modernisieren: "M12 26a12 12 0 0 1 21-8l3 3M36 13v8h-8M36 24a12 12 0 0 1-21 8l-3-3M12 37v-8h8", seo: "M21 12a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM28.5 29.5 38 39M17 23l3 3 5-6", unsicher: "M18 18a6 6 0 1 1 8.5 5.5c-1.8.9-2.5 2-2.5 4M24 34v.5",
  preis: "M11 24 24 11h13v13L24 37zM31 17h.1", vertrag: "M14 10h14l7 7v21H14zM28 10v7h7M19 25h11M19 31h7", person: "M24 24a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM11 38c1.5-7 6.500-10 13-10s11.500 3 13 10", hilfe: "M12 30V23a12 12 0 0 1 24 0v7M9 28h6v8H9zM33 28h6v8h-6zM36 36c0 3-4 4-9 4",
  anfragen: "M10 13h28v18H22l-7 6v-6h-5zM17 20h14M17 25h9", sichtbarkeit: "M7 24s6-11 17-11 17 11 17 11-6 11-17 11S7 24 7 24zM24 19a5 5 0 1 0 0 10 5 5 0 0 0 0-10z", auftritt: "M24 9l4.500 9.500L39 20l-7.500 7.300L33.300 38 24 33l-9.300 5 1.800-10.700L9 20l10.500-1.500z", leistungen: "M10 11h12v12H10zM26 11h12v12H26zM10 27h12v12H10zM26 27h12v12H26z", gefunden: "M24 41s-12-10-12-20a12 12 0 0 1 24 0c0 10-12 20-12 20zM24 17a4 4 0 1 0 0 8 4 4 0 0 0 0-8z", bewerbungen: "M9 17h30v20H9zM19 17v-5h10v5M9 25h30", sonstiges: "M14 24h.1M24 24h.1M34 24h.1",
  haken: "M11 25l9 9 18-20",
} as const;
export type Icon2Name = keyof typeof pfade;
export const Icon2 = ({ name, ...p }: { name: Icon2Name } & SVGProps<SVGSVGElement>) => <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" {...p}><path d={pfade[name]} /></svg>;
