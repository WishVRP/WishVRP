export function euro(cents: number, locale: "de" | "en" = "de"): string {
  // en-IE: englische Schreibweise mit Euro („€2.99“)
  return new Intl.NumberFormat(locale === "en" ? "en-IE" : "de-DE", { style: "currency", currency: "EUR" }).format(cents / 100);
}

export function dateDe(d: Date | string | null | undefined, withTime = false): string {
  if (!d) return "–";
  const date = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("de-DE", withTime ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" }).format(date);
}
