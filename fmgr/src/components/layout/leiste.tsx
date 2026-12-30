"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon2 } from "@/components/ui/icons2";
import { ctaFuer, wege, zweiteCta, type Kontaktdaten } from "@/config/kontakt";
const NICHT = /^\/(website-planen|projektanfrage|kontakt|seo-check|support\/.|intern|portal|anmelden|zugang|passwort|sicherheit|einladung|angebot|einwilligung|datenschutz|impressum|agb|tools\/.|entwurf-ansicht|vergleich|webdesign\/beispiele)/;
/** Schmale Leiste auf Smartphones. Erscheint nach dem Einstieg und verschwindet vor Abschluss und Fuß, damit sie nichts verdeckt. */
export function Leiste({ k }: { k: Kontaktdaten }) {
  const path = usePathname(), [an, setAn] = useState(false);
  useEffect(() => {
    let ende = false;
    const f = () => setAn(window.scrollY > 700 && !ende && !document.activeElement?.matches("input, textarea, select"));
    const io = new IntersectionObserver((l) => { for (const e of l) (e.target as HTMLElement).dataset.da = String(e.isIntersecting); ende = !!document.querySelector("[data-da=true]"); f(); });
    document.querySelectorAll(".fuss, .abschluss, .hero").forEach((x) => io.observe(x));
    window.addEventListener("scroll", f, { passive: true }); document.addEventListener("focusin", f); document.addEventListener("focusout", f);
    return () => { io.disconnect(); window.removeEventListener("scroll", f); document.removeEventListener("focusin", f); document.removeEventListener("focusout", f); };
  }, [path]);
  if (NICHT.test(path)) return null;
  const c = ctaFuer(path), z = zweiteCta(c), direkt = wege(k).filter((w) => w[0] !== "mail");
  return <div className={`leiste keindruck${an ? " an" : ""}`} inert={!an}><Link className="knopf" href={c.href}>{c.kurz}</Link>{direkt.length ? direkt.map(([ic, name, , href]) => <a key={name} className="rund" href={href} aria-label={name === "Telefon" ? "Anrufen" : `${name} öffnen`}><Icon2 name={ic} /></a>) : <Link href={z.href}>{z.kurz}</Link>}</div>;
}
