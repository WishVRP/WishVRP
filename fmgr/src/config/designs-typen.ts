/** Stile und Typen der Konzepte, ohne die Inhalte. So bleibt die Galerie leicht. */
export const stilNamen = { minimal: "Modern und minimalistisch", elegant: "Elegant und hochwertig", serioes: "Seriös und professionell", kreativ: "Kreativ und auffällig", dunkel: "Dunkel und exklusiv", hell: "Hell und freundlich" } as const;
export type Stil = keyof typeof stilNamen;
export type Aufbau = "kino" | "geteilt" | "magazin" | "karten" | "raster" | "menue" | "katalog" | "formular" | "streifen" | "natur" | "mauer" | "schalter" | "expose" | "groessen" | "strecke" | "kalender" | "filmstreifen" | "tafel" | "strasse" | "leitstand";
export type Schrift = "bebas" | "barlow" | "fraunces" | "cormorant" | "nunito" | "inter" | "space" | "manrope";
export type Design = {
  slug: string; branche: string; name: string; stil: Stil; aufbau: Aufbau; idee: string;
  /** Hintergrund, Text, Akzent, Text auf Akzent, zweite Fläche, Text auf zweiter Fläche */
  f: [string, string, string, string, string, string]; schrift: [Schrift, Schrift]; bilder: string[];
  firma: string; nav: string[]; h1: string; sub: string; cta: string; cta2: string; titel2: string; punkte: [string, string, string?][]; schluss: string;
};
export const schriftNamen: Record<Schrift, string> = { bebas: "Bebas Neue", barlow: "Barlow Condensed", fraunces: "Fraunces", cormorant: "Cormorant Garamond", nunito: "Nunito", inter: "Inter", space: "Space Grotesk", manrope: "Manrope" };
