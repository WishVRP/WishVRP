"use client";
import { useEffect, useRef, useState } from "react";
export function ReadingNav({ items, progress }: { items: { id: string; text: string }[]; progress: boolean }) {
  const [cur, setCur] = useState(""), bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const f = () => { raf = 0;
      const a = document.querySelector(".prosa"); if (!a) return;
      const r = a.getBoundingClientRect();
      if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, Math.max(0, (innerHeight * 0.5 - r.top) / r.height))})`;
      setCur(items.filter((i) => (document.getElementById(i.id)?.getBoundingClientRect().top ?? 1e9) < innerHeight * 0.35).at(-1)?.id ?? "");
    };
    const on = () => { raf ||= requestAnimationFrame(f); };
    f(); addEventListener("scroll", on, { passive: true }); return () => { removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [items]);
  if (!items.length) return null;
  return <>{progress && <div className="fortschritt" ref={bar} aria-hidden="true" />}<nav aria-label="Inhalt dieser Seite"><h2>Inhalt</h2><ol>{items.map((i) => <li key={i.id}><a href={`#${i.id}`} aria-current={cur === i.id ? "location" : undefined}>{i.text}</a></li>)}</ol></nav></>;
}
