"use client";
import type { Step } from "@/lib/limits";
/** Meldet nur den Namen eines Schritts, einmal je Seitenaufruf. Ohne Adresse, Inhalt oder Kennung. */
const schon = new Set<string>();
export function melden(schritt: Step) {
  if (schon.has(schritt) || typeof navigator === "undefined") return;
  schon.add(schritt);
  try { navigator.sendBeacon("/api/ereignis/", schritt); } catch { /* Messung ist nie nötig */ }
}
