import { notFound } from "next/navigation";
import { Entwurf } from "@/components/entwurf/entwurf";
import "@/components/entwurf/entwurf.css";
import { findDesign } from "@/config/designs";
export const metadata = { title: "Designkonzept", robots: { index: false, follow: false } };
/** Nur für scripts/entwuerfe.mjs: reine Ansicht ohne Kopf und Fuß, außerhalb der lokalen Umgebung nicht erreichbar. */
export default async function Page({ params, searchParams }: PageProps<"/entwurf-ansicht/[slug]">) {
  if ((process.env.SITE_MODE || "lokal") !== "lokal") notFound();
  const d = findDesign((await params).slug);
  if (!d) notFound();
  const q = await searchParams;
  return <div className={`ew-allein${q.x === "1" ? " roe" : ""}`}><Entwurf d={d} mobil={q.m === "1"} />{q.x === "1" && <Lesart />}</div>;
}
/** Zusätzliche Hinweise der „Lesart“, abgestimmt auf das Konzept Ziegelrot bei 1280 × 960. Reine Demonstration. */
const Lesart = () => <div className="lesart" aria-hidden="true">{([
  ["gut", 64, 112, "Seitentitel", "Dachdecker in Musterstadt | Musterdach"], ["gut", 806, 112, "Technik", "Aufnahme bei Google erlaubt"], ["gut", 596, 62, "Interne Links", "4 Unterseiten"],
  ["tipp", 112, 194, "Potenzial", "Der Ort fehlt in der Überschrift"], ["gut", 64, 556, "Alt-Text", "Rotes Haus mit Ziegeldach"], ["tipp", 64, 602, "Hinweis", "Titelbild lädt als WebP schneller"], ["gut", 806, 580, "Strukturierte Daten", "Dachdecker, Musterstadt"],
] as const).map(([a, x, y, t, w]) => <p key={t} data-a={a} style={{ left: x, top: y }}><b>{t}</b>{w}</p>)}</div>;
