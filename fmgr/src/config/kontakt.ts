/** Kontaktwege und passende Handlung je Seite. Wege ohne hinterlegte Angaben gibt es nicht. */
export type Kontaktdaten = { email: string; phone: string; whatsapp: string };
export const telLink = (t: string) => `tel:${t.replace(/[^+\d]/g, "")}`;
/** wa.me braucht die Nummer mit Ländervorwahl, nur Ziffern. Andere Eingaben ergeben keinen Link. */
export const waLink = (n: string) => { const z = n.replace(/\(0\)/, "").replace(/[\s()/.-]/g, "").replace(/^00/, "+"); return /^\+[1-9]\d{7,14}$/.test(z) ? `https://wa.me/${z.slice(1)}` : null; };
export const wege = (k: Kontaktdaten) => ([["mail", "E-Mail", k.email, k.email && `mailto:${k.email}`], ["telefon", "Telefon", k.phone, k.phone && telLink(k.phone)], ["chat", "WhatsApp", k.whatsapp, k.whatsapp && waLink(k.whatsapp)]] as const).filter((w): w is typeof w & { 3: string } => !!w[3]);

export type Cta = { text: string; kurz: string; href: string };
const planen: Cta = { text: "Meine Website planen", kurz: "Website planen", href: "/website-planen/" }, pruefen: Cta = { text: "Website kostenlos prüfen", kurz: "Website prüfen", href: "/seo-check/" };
const regeln: [RegExp, Cta][] = [
  [/^\/preise\//, { text: "Passendes Paket finden", kurz: "Paket finden", href: "/website-planen/" }],
  [/^\/ergebnisse\//, { text: "Ähnliches Projekt anfragen", kurz: "Projekt anfragen", href: "/projektanfrage/?art=direkt" }],
  [/^\/support\//, { text: "Supportzeitraum auswählen", kurz: "Zeitraum wählen", href: "/support/anfragen/" }],
  [/^\/(seo|google|ki-|chatgpt|technisches|lokales|tools)/, pruefen],
];
export const ctaFuer = (pfad: string): Cta => regeln.find(([r]) => r.test(pfad))?.[1] ?? planen;
export const zweiteCta = (c: Cta): Cta => (c.href === pruefen.href ? planen : pruefen);
