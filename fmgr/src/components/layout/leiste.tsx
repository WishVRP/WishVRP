"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
const NICHT = /^\/(website-planen|projektanfrage|kontakt|seo-check|support\/|intern|portal|anmelden|sicherheit|einladung|angebot|einwilligung|datenschutz|impressum|agb|tools|entwurf-ansicht)/;
/** Schmale Leiste auf Smartphones. Erscheint nach dem Einstieg und verschwindet vor Abschluss und Fuß. */
export function Leiste() {
  const path = usePathname(), [an, setAn] = useState(false);
  useEffect(() => {
    let ende = false;
    const f = () => setAn(window.scrollY > 700 && !ende);
    const io = new IntersectionObserver((l) => { for (const e of l) (e.target as HTMLElement).dataset.da = String(e.isIntersecting); ende = !!document.querySelector("[data-da=true]"); f(); });
    document.querySelectorAll(".fuss, .abschluss, .hero").forEach((x) => io.observe(x));
    window.addEventListener("scroll", f, { passive: true });
    return () => { io.disconnect(); window.removeEventListener("scroll", f); };
  }, [path]);
  if (NICHT.test(path)) return null;
  return <div className={`leiste keindruck${an ? " an" : ""}`} inert={!an}><Link className="knopf" href="/website-planen/">Preis berechnen</Link><Link href="/seo-check/">Website prüfen</Link></div>;
}
