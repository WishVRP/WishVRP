"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import desk from "@/assets/entwuerfe/ziegelrot-desktop.webp";
import lesart from "@/assets/entwuerfe/ziegelrot-lesart.webp";
import mob from "@/assets/entwuerfe/ziegelrot-mobil.webp";

/** Stationen der Führung: Position in Prozent des Bildes. Die passenden Markierungen stehen in entwurf-ansicht (Lesart). */
const stationen = [
  { x: 17, y: 28, t: "Überschrift (H1)", s: "Sie sagt Google, worum es auf der Seite geht." },
  { x: 17, y: 13.5, t: "Seitentitel", s: "Er steht als blaue Zeile im Suchergebnis." },
  { x: 56, y: 6.5, t: "Interne Links", s: "Sie führen Google und Besucher zu weiteren Seiten." },
  { x: 47, y: 45, t: "Keywords", s: "Die Leistungen stehen in den Worten der Kunden." },
  { x: 16, y: 60, t: "Alt-Text", s: "Er beschreibt Bilder für Suchmaschinen und Vorleseprogramme." },
  { x: 74, y: 61, t: "Strukturierte Daten", s: "Angaben zum Betrieb, die Maschinen direkt auslesen." },
  { x: 20, y: 21, t: "Potenzial", s: "Der Ort fehlt in der Überschrift. Das wäre schnell ergänzt." },
] as const;
const HALT = 3800;

/** Startmotiv: Beispielwebsite, darüber die Lupe aus dem Logo. In ihr liegt dieselbe Stelle vergrößert, so wie Suchmaschinen sie lesen. */
export function Schau() {
  const box = useRef<HTMLDivElement>(null), ziel = useRef({ x: 17, y: 28, frei: 0 }), pause = useRef(false), wecken = useRef<() => void>(() => {});
  const [nr, setNr] = useState(0), [steht, setSteht] = useState(false);

  const gehe = useCallback((i: number, lang = 9000) => { ziel.current = { x: stationen[i].x, y: stationen[i].y, frei: performance.now() + lang }; setNr(i); wecken.current(); }, []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x: number = stationen[0].x, y: number = stationen[0].y, i = 0, id = 0, da = false, drueckt = false;
    ziel.current.frei = performance.now() + HALT;
    const setze = () => { el.style.setProperty("--lx", x.toFixed(2)); el.style.setProperty("--ly", y.toFixed(2)); };
    const bild = (t: number) => {
      const z = ziel.current;
      if (!ruhig && !pause.current && t > z.frei) { i = (i + 1) % stationen.length; Object.assign(z, { x: stationen[i].x, y: stationen[i].y, frei: t + HALT }); setNr(i); }
      const dx = z.x - x, dy = z.y - y;
      if (ruhig) { x = z.x; y = z.y; } else { x += dx * 0.075; y += dy * 0.075; }
      setze();
      // Ohne Bewegung kein Dauerlauf: Angehalten oder bei reduzierter Bewegung endet die Schleife am Ziel.
      id = da && !((ruhig || pause.current) && Math.abs(dx) + Math.abs(dy) < 0.05) ? requestAnimationFrame(bild) : 0;
    };
    const los = () => { if (da && !id) id = requestAnimationFrame(bild); };
    wecken.current = los;
    const hin = (e: PointerEvent, lang: number) => {
      const r = el.getBoundingClientRect(), px = Math.max(6, Math.min(94, ((e.clientX - r.left) / r.width) * 100)), py = Math.max(6, Math.min(94, ((e.clientY - r.top) / r.height) * 100));
      ziel.current = { x: px, y: py, frei: performance.now() + lang };
      i = stationen.reduce((b, s, n) => (Math.hypot(s.x - px, (s.y - py) * 0.75) < Math.hypot(stationen[b].x - px, (stationen[b].y - py) * 0.75) ? n : b), 0);
      setNr(i); los();
    };
    // Finger: tippen oder seitlich ziehen. Senkrechtes Wischen bleibt Scrollen (touch-action: pan-y).
    const bewegt = (e: PointerEvent) => { if (e.pointerType === "mouse" || drueckt) hin(e, 3000); }, runter = (e: PointerEvent) => { drueckt = true; if (e.pointerType !== "mouse") hin(e, 6000); }, hoch = () => { drueckt = false; };
    const io = new IntersectionObserver(([e]) => { da = e.isIntersecting; los(); });
    io.observe(el);
    el.addEventListener("pointermove", bewegt, { passive: true }); el.addEventListener("pointerdown", runter, { passive: true });
    window.addEventListener("pointerup", hoch); window.addEventListener("pointercancel", hoch);
    return () => { io.disconnect(); cancelAnimationFrame(id); el.removeEventListener("pointermove", bewegt); el.removeEventListener("pointerdown", runter); window.removeEventListener("pointerup", hoch); window.removeEventListener("pointercancel", hoch); };
  }, []);

  const s = stationen[nr];
  return (
    <figure className="schau">
      <div className="schau-innen">
        <div className="schau-desk" ref={box} role="img" aria-label="Demonstration an einer erfundenen Dachdecker-Website. Eine Lupe vergrößert die Stelle und zeigt, was Suchmaschinen dort lesen: Seitentitel, Überschriften, Links, Bildtexte, strukturierte Daten und mögliche Verbesserungen.">
          <Image src={desk} alt="" priority sizes="(min-width: 62rem) 52vw, 94vw" draggable={false} />
          <div className="schau-linse"><div className="schau-lesart"><Image src={lesart} alt="" loading="eager" fetchPriority="low" sizes="(min-width: 62rem) 78vw, 190vw" draggable={false} /></div></div>
          {/* Vorgerendertes Standbild der 3D-Lupe, Form wie im FMGR-Logo */}
          <picture className="schau-lupe"><source type="image/avif" srcSet="/lupe/lupe-480.avif 480w, /lupe/lupe-960.avif 960w" sizes="50vw" />{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/lupe/lupe-960.webp" width={960} height={960} alt="" draggable={false} /></picture>
        </div>
        <div className="schau-mob"><Image src={mob} alt="" sizes="(min-width: 62rem) 12vw, 24vw" /></div>
      </div>
      <figcaption>
        <p className="schau-text" data-tipp={s.t === "Potenzial" || undefined}><strong>{s.t}</strong> {s.s}</p>
        <div className="schau-steuer"><div role="group" aria-label="Stelle in der Demonstration wählen">{stationen.map((x, i) => <button key={x.t} type="button" aria-label={x.t} aria-pressed={i === nr} onClick={() => gehe(i)} />)}</div><button type="button" className="schau-pause" aria-pressed={steht} onClick={() => { pause.current = !steht; setSteht(!steht); if (steht) wecken.current(); }}>{steht ? "Weiter" : "Anhalten"}</button><span>Demonstration, erfundener Betrieb</span></div>
      </figcaption>
    </figure>
  );
}
