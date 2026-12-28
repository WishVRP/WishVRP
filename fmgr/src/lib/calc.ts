/** Wirtschaftlichkeit eines Auftrags. Alle Beträge in Cent, Zeiten in Minuten. */
export type CalcInput = { revenueCents: number; directCents: number; hourlyCents: number; pages: number; minutesPerPage: number; meetings: number; corrections: number; reporting: number };
export type CalcResult = { marginCents: number; availableMinutes: number; plannedMinutes: number; reserveMinutes: number; effectiveHourlyCents: number | null; over: boolean };
export function calculate(i: CalcInput): CalcResult {
  const marginCents = i.revenueCents - i.directCents;
  const availableMinutes = i.hourlyCents > 0 ? Math.floor((Math.max(0, marginCents) / i.hourlyCents) * 60) : 0;
  const plannedMinutes = Math.round(i.pages * i.minutesPerPage + i.meetings + i.corrections + i.reporting);
  return { marginCents, availableMinutes, plannedMinutes, reserveMinutes: availableMinutes - plannedMinutes, effectiveHourlyCents: plannedMinutes ? Math.round(marginCents / (plannedMinutes / 60)) : null, over: plannedMinutes > availableMinutes };
}
export const hm = (min: number) => { const a = Math.abs(min); return `${min < 0 ? "−" : ""}${Math.floor(a / 60)} Std. ${a % 60} Min.`; };
