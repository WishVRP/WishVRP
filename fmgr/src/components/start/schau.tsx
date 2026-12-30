"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";
import desk from "@/assets/entwuerfe/ziegelrot-desktop.webp";
import lesart from "@/assets/entwuerfe/ziegelrot-lesart.webp";
import mob from "@/assets/entwuerfe/ziegelrot-mobil.webp";

/** Startmotiv: fertige Website auf Desktop und Smartphone. Die Lupe zeigt an derselben Stelle, was Suchmaschinen lesen. */
export function Schau() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let x = 30, y = 34, zx = x, zy = y, frei = 0, id = 0, sichtbar = false;
    const bild = (t: number) => {
      if (t > frei) { const p = t / 5200; zx = 33 + Math.sin(p) * 21; zy = 42 + Math.sin(p * 1.7 + 1) * 24; }
      x += (zx - x) * 0.055; y += (zy - y) * 0.055;
      el.style.setProperty("--lx", x.toFixed(2)); el.style.setProperty("--ly", y.toFixed(2));
      id = sichtbar ? requestAnimationFrame(bild) : 0;
    };
    const an = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      zx = Math.max(6, Math.min(94, ((e.clientX - r.left) / r.width) * 100)); zy = Math.max(8, Math.min(92, ((e.clientY - r.top) / r.height) * 100));
      frei = performance.now() + 2500;
    };
    const io = new IntersectionObserver(([e]) => { sichtbar = e.isIntersecting; if (sichtbar && !id) id = requestAnimationFrame(bild); });
    io.observe(el); el.addEventListener("pointermove", an, { passive: true });
    return () => { io.disconnect(); el.removeEventListener("pointermove", an); cancelAnimationFrame(id); };
  }, []);
  return (
    <figure className="schau">
      <div className="schau-innen" role="img" aria-label="Designkonzept einer Dachdecker-Website auf Desktop und Smartphone. Eine Lupe zeigt, welche Überschriften und Links Suchmaschinen darin lesen.">
        <div className="schau-desk" ref={box}>
          <Image src={desk} alt="" priority sizes="(min-width: 62rem) 52vw, 94vw" />
          <div className="schau-lesart"><Image src={lesart} alt="" priority sizes="(min-width: 62rem) 52vw, 94vw" /></div>
          {/* Vorgerendertes Standbild der 3D-Lupe */}
          <picture className="schau-lupe"><source type="image/avif" srcSet="/lupe/lupe-480.avif 480w, /lupe/lupe-960.avif 960w" sizes="50vw" />{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/lupe/lupe-960.webp" width={960} height={960} alt="" /></picture>
        </div>
        <div className="schau-mob"><Image src={mob} alt="" priority sizes="(min-width: 62rem) 12vw, 24vw" /></div>
      </div>
      <figcaption><span>Vorn: was Ihre Kunden sehen.</span> <span>In der Lupe: was Google liest.</span></figcaption>
    </figure>
  );
}
