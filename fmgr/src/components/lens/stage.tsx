"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { LensHandle } from "./scene";

const Szene = () => (
  <div className="szene">
    <div className="eb eb-1">ihre-firma.de › kurse › zu-zweit</div>
    <div className="eb eb-2">Schmiedekurs zu zweit –<br />Ablauf, Termine und Preis</div>
    <div className="eb eb-3"><mark>Der Kurs dauert acht Stunden.</mark><br />Material und Werkzeug sind<br />enthalten. Vorkenntnisse<br />brauchen Sie nicht.</div>
  </div>
);

export type Ring = { fulfilled: number; checkable: number };

/** 3D nur bei geeigneter Hardware. ?lupe=3d erzwingt die Szene für Tests, ?lupe=standbild schaltet sie ab. */
function allow3d(): "nein" | "ja" | "erzwungen" {
  const q = new URLSearchParams(location.search).get("lupe");
  if (q === "3d") return "erzwungen";
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
  if (q === "standbild" || matchMedia("(prefers-reduced-motion: reduce)").matches || matchMedia("(prefers-reduced-data: reduce)").matches) return "nein";
  if (!matchMedia("(min-width: 62rem) and (hover: hover)").matches) return "nein";
  if (n.connection?.saveData || /2g|3g/.test(n.connection?.effectiveType ?? "") || (n.deviceMemory ?? 8) < 4 || (n.hardwareConcurrency ?? 4) < 4) return "nein";
  return "ja";
}

export function LensStage({ focus, ring }: { focus: boolean; ring: Ring | null }) {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null), lens = useRef<LensHandle | null>(null);
  const focusRef = useRef(focus);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const mode = allow3d();
    const el = box.current, cv = canvas.current;
    if (mode === "nein" || !el || !cv) return;
    let gone = false;
    let cleanup = () => {};
    const start = async () => {
      try {
        const { createLens } = await import("./scene");
        if (gone) return;
        const l = createLens(cv, cv.clientWidth, { still: mode === "erzwungen", onFirstFrame: () => setLive(true) });
        lens.current = l;
        l.draw();
        const ro = new ResizeObserver(() => l.resize(cv.clientWidth));
        ro.observe(cv);
        const io = new IntersectionObserver(([e]) => l.setActive(e.isIntersecting));
        io.observe(el);
        const vis = () => l.setActive(!document.hidden);
        const inner = el.firstElementChild as HTMLElement;
        const move = (e: PointerEvent) => {
          if (e.pointerType !== "mouse" || focusRef.current) return;
          const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
          l.aim(y * 6, x * 8);
          inner.style.setProperty("--px", x.toFixed(3)); inner.style.setProperty("--py", y.toFixed(3));
        };
        const lost = (e: Event) => { e.preventDefault(); setLive(false); };
        window.addEventListener("pointermove", move, { passive: true });
        document.addEventListener("visibilitychange", vis);
        cv.addEventListener("webglcontextlost", lost);
        cleanup = () => { ro.disconnect(); io.disconnect(); window.removeEventListener("pointermove", move); document.removeEventListener("visibilitychange", vis); cv.removeEventListener("webglcontextlost", lost); l.dispose(); lens.current = null; };
      } catch { setLive(false); /* Standbild bleibt sichtbar */ }
    };
    const idle = window.requestIdleCallback ?? ((f: () => void) => window.setTimeout(f, 1200));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    let id = 0;
    const later = () => { id = idle(() => void start(), { timeout: 4000 }) as number; };
    if (document.readyState === "complete") later(); else window.addEventListener("load", later, { once: true });
    return () => { gone = true; window.removeEventListener("load", later); cancel(id); cleanup(); };
  }, []);

  useEffect(() => { focusRef.current = focus; lens.current?.aim(focus ? 3 : 0, focus ? -20 : 0); }, [focus]);

  const share = ring && ring.checkable ? ring.fulfilled / ring.checkable : 0;
  return (
    <div ref={box} className={`buehne${ring ? " ring" : ""}`} aria-hidden="true">
      <div className="buehne-innen">
        <div className="ebenen unscharf"><Szene /></div>
        <div className="schatten" />
        <div className="ebenen scharf"><Szene /></div>
        <div className={`lupe${live ? " live" : ""}`}>
          <picture>
            <source type="image/avif" srcSet="/lupe/lupe-480.avif 480w, /lupe/lupe-960.avif 960w, /lupe/lupe-1400.avif 1400w" sizes="(min-width: 62rem) 50vw, 500px" />
            {/* Eigenes, vorgerendertes Standbild mit fester Größe; next/image brächte hier keinen Vorteil. */}
            <img src="/lupe/lupe-960.webp" srcSet="/lupe/lupe-480.webp 480w, /lupe/lupe-960.webp 960w, /lupe/lupe-1400.webp 1400w" sizes="(min-width: 62rem) 50vw, 500px" width={960} height={960} alt="" />
          </picture>
          <canvas ref={canvas} />
        </div>
        <div className="ergebnisring">
          <svg viewBox="0 0 100 100" fill="none">
            <circle cx="50" cy="50" r="47" stroke="#2b3548" strokeWidth="3" />
            {ring && <circle className="bogen" cx="50" cy="50" r="47" stroke="#D6FA53" strokeWidth="3" pathLength={1} style={{ strokeDashoffset: 1 - share } as CSSProperties} />}
          </svg>
          {ring && <div><b>{ring.fulfilled}</b><span>von {ring.checkable} prüfbaren<br />Kriterien erfüllt</span></div>}
        </div>
      </div>
    </div>
  );
}
