"use client";
import { findDesign } from "@/config/designs";
import { Entwurf } from "./entwurf";
import "./entwurf.css";
/** Lebendige Ansicht eines Konzepts. Wird erst beim Öffnen geladen. */
export default function Live({ slug, mobil }: { slug: string; mobil: boolean }) {
  const d = findDesign(slug);
  return d ? <Entwurf key={slug + mobil} d={d} mobil={mobil} lebt /> : null;
}
