/** Branchen für Konfigurator, Galerie, Branchenseiten und Kundenverwaltung. seite: Es gibt eine ausgearbeitete Seite in content/branchen. */
export type Branche = { slug: string; name: string; gruppe: "Fahrzeuge" | "Handwerk und Haus" | "Gesundheit und Pflege" | "Gastronomie und Freizeit" | "Beratung und Service" };
export const branchen: Branche[] = [
  { slug: "fahrzeugaufbereitung", name: "Fahrzeugaufbereitung", gruppe: "Fahrzeuge" },
  { slug: "autowerkstatt", name: "Autowerkstatt", gruppe: "Fahrzeuge" },
  { slug: "autohandel", name: "Autohandel", gruppe: "Fahrzeuge" },
  { slug: "fahrschule", name: "Fahrschule", gruppe: "Fahrzeuge" },
  { slug: "dachdecker", name: "Dachdecker", gruppe: "Handwerk und Haus" },
  { slug: "elektriker", name: "Elektriker", gruppe: "Handwerk und Haus" },
  { slug: "sanitaer-heizung", name: "Sanitär und Heizung", gruppe: "Handwerk und Haus" },
  { slug: "garten-landschaftsbau", name: "Garten- und Landschaftsbau", gruppe: "Handwerk und Haus" },
  { slug: "gebaeudereinigung", name: "Gebäudereinigung", gruppe: "Handwerk und Haus" },
  { slug: "umzugsunternehmen", name: "Umzugsunternehmen", gruppe: "Handwerk und Haus" },
  { slug: "manufakturen", name: "Manufaktur und Werkstattverkauf", gruppe: "Handwerk und Haus" },
  { slug: "friseur", name: "Friseur", gruppe: "Gesundheit und Pflege" },
  { slug: "kosmetikstudio", name: "Kosmetikstudio", gruppe: "Gesundheit und Pflege" },
  { slug: "tattoo-studio", name: "Tattoo-Studio", gruppe: "Gesundheit und Pflege" },
  { slug: "fitnessstudio", name: "Fitnessstudio", gruppe: "Gesundheit und Pflege" },
  { slug: "hundesalon", name: "Hundesalon", gruppe: "Gesundheit und Pflege" },
  { slug: "restaurant", name: "Restaurant", gruppe: "Gastronomie und Freizeit" },
  { slug: "cafe", name: "Café", gruppe: "Gastronomie und Freizeit" },
  { slug: "kochschulen", name: "Kochschule", gruppe: "Gastronomie und Freizeit" },
  { slug: "hochzeitslocations", name: "Hochzeitslocation", gruppe: "Gastronomie und Freizeit" },
  { slug: "immobilienmakler", name: "Immobilienmakler", gruppe: "Beratung und Service" },
  { slug: "unternehmensberatung", name: "Unternehmensberatung", gruppe: "Beratung und Service" },
  { slug: "sicherheitsdienst", name: "Sicherheitsdienst", gruppe: "Beratung und Service" },
  { slug: "fotograf", name: "Fotograf", gruppe: "Beratung und Service" },
];
export const branchenGruppen = [...new Set(branchen.map((b) => b.gruppe))];
export const brancheName = (slug: string) => branchen.find((b) => b.slug === slug)?.name;
