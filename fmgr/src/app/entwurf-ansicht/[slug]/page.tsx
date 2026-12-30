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
  return <div className="ew-allein"><Entwurf d={d} mobil={(await searchParams).m === "1"} /></div>;
}
