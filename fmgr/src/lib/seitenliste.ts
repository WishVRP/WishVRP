import "server-only";
import { branchen } from "@/config/branchen";
import { branchenSeiten } from "@/config/branchen-seiten";
import { corePages } from "@/config/pages";
import { alleBeitraege } from "./artikel";
export type Seite = { path: string; name: string; art: string; thema: string; index: boolean; stand: string; status: string };
/** Alle Adressen der Website mit Bearbeitungsstand. Quelle für die interne Seitenübersicht. */
export async function seitenliste(): Promise<Seite[]> {
  const b = await alleBeitraege();
  return [
    ...corePages.map((p) => ({ path: p.path, name: p.name, art: { kern: "Kernseite", werkzeug: "Werkzeug", recht: "Pflichtseite" }[p.group], thema: p.term || p.intent, index: p.index, stand: p.updated, status: p.group === "recht" ? "Entwurf, Rechtsprüfung offen" : "fertig" })),
    ...branchenSeiten.map((x) => ({ path: `/branchen/${x.slug}/`, name: branchen.find((y) => y.slug === x.slug)?.name ?? x.slug, art: "Branche", thema: "Website für die Branche", index: x.status === "freigegeben", stand: corePages[0].updated, status: x.status === "freigegeben" ? "fertig" : "Entwurf" })),
    ...b.filter((x) => x.bereich === "wissen").map((x) => ({ path: x.path, name: x.title, art: "Wissen", thema: x.begriff, index: x.status === "freigegeben", stand: x.stand, status: x.status === "freigegeben" ? "fertig, Abnahme durch einen Menschen offen" : "Entwurf" })),
  ];
}
