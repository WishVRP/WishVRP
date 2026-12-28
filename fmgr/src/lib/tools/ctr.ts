export type Period = { clicks: number; impressions: number };
/** Zerlegt den Klickunterschied: erst mehr Impressionen bei alter Klickrate, dann andere Klickrate bei neuen Impressionen. Die Summe ergibt genau den Unterschied. */
export function compare(a: Period, b: Period) {
  const ra = a.impressions ? a.clicks / a.impressions : null, rb = b.impressions ? b.clicks / b.impressions : null;
  const reach = ra === null ? null : (b.impressions - a.impressions) * ra;
  const rate = ra === null || rb === null ? null : (rb - ra) * b.impressions;
  return { ra, rb, diff: b.clicks - a.clicks, reach, rate };
}
export function parseCount(s: string): number | null { const t = s.trim().replace(/[.\s ]/g, ""); return /^\d{1,12}$/.test(t) ? Number(t) : null; }
