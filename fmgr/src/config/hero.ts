/**
 * Überschriften des Startbereichs. Für einen Vergleich genügt eine weitere Variante und HERO_VARIANTE in der Umgebung.
 * Der Teil „akzent“ erscheint in der Markenfarbe. „{ab}“ wird durch den niedrigsten Paketpreis ersetzt.
 */
export type HeroVariante = { zeile: string; akzent: string; text: string; anker: string };
const text = "Wir erstellen Ihre professionelle Website oder optimieren Ihren bestehenden Internetauftritt für Google und KI-Suchmaschinen.", anker = "Bereits ab {ab} einmalig.";
export const heroVarianten = {
  konkurrenz: { zeile: "Ihre Konkurrenz wird gefunden.", akzent: "Und Sie?", text, anker },
  festpreis: { zeile: "Professionelle Websites. Bessere Sichtbarkeit.", akzent: "Faire Festpreise.", text, anker },
} satisfies Record<string, HeroVariante>;
export type HeroKey = keyof typeof heroVarianten;
const wunsch = (process.env.HERO_VARIANTE ?? "").trim();
export const heroKey: HeroKey = wunsch in heroVarianten ? (wunsch as HeroKey) : "konkurrenz";
