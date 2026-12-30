"use client";
import Image from "next/image";
import { useState } from "react";
import desk from "@/assets/ulbrich-desktop.jpg";
import mob from "@/assets/ulbrich-mobil.jpg";
import { change, num, ulbrich as u } from "@/config/case-ulbrich";
/** Website-Ansichten der Fallstudie: groß und einzeln umschaltbar. */
export function Ansichten() {
  const [g, setG] = useState<"d" | "m">("d");
  return (
    <figure className="ansichten">
      <div className="umschalter" role="group" aria-label="Ansicht wählen"><button type="button" aria-pressed={g === "d"} onClick={() => setG("d")}>Desktop</button><button type="button" aria-pressed={g === "m"} onClick={() => setG("m")}>Smartphone</button></div>
      <div className={`buehne-u ${g}`} aria-live="polite">{g === "d"
        ? <div className="browser"><span aria-hidden="true"><i /><i /><i /><b>messermanufaktur-ulbrich.de</b></span><Image src={desk} alt="Startseite der Messermanufaktur Ulbrich am Desktop: Damastmesser und die Überschrift „Schmiedekurse und handgeschmiedete Messer“" sizes="(min-width: 75rem) 72rem, 94vw" /></div>
        : <div className="telefon"><Image src={mob} alt="Dieselbe Startseite auf dem Smartphone" sizes="24rem" /></div>}</div>
      <figcaption>Ansicht vom 28. Dezember 2026. Die Website kann inzwischen anders aussehen.</figcaption>
    </figure>
  );
}
/** Klicks je Seite, beide Zeiträume. Balken beginnen bei null, Werte stehen immer als Text daneben. */
export function SeitenVergleich() {
  const [sicht, setSicht] = useState<"klicks" | "plus">("klicks"), z = u.pages.map((p) => ({ ...p, plus: p.after - p.before })), max = Math.max(...z.map((p) => (sicht === "klicks" ? p.after : p.plus)));
  const seiten = sicht === "plus" ? [...z].sort((a, b) => b.plus - a.plus) : z;
  return (
    <figure className="seiten-v">
      <div className="umschalter" role="group" aria-label="Darstellung wählen"><button type="button" aria-pressed={sicht === "klicks"} onClick={() => setSicht("klicks")}>Vorher und nachher</button><button type="button" aria-pressed={sicht === "plus"} onClick={() => setSicht("plus")}>Nur der Zuwachs</button></div>
      <dl>{seiten.map((p) => <div key={p.name}><dt>{p.name}</dt>{sicht === "klicks"
        ? <><dd><i style={{ width: `${(p.before / max) * 100}%` }} /><span><span className="vh">{u.before.label}: </span>{num(p.before)}</span></dd><dd className="neu"><i style={{ width: `${(p.after / max) * 100}%` }} /><span><span className="vh">{u.after.label}: </span>{num(p.after)}</span></dd></>
        : <dd className="neu"><i style={{ width: `${(p.plus / max) * 100}%` }} /><span>+{num(p.plus)}{p.before > 0 && <> ({change(p.before, p.after)})</>}</span></dd>}</div>)}</dl>
      <figcaption className="leise klein">{sicht === "klicks" ? <><i className="punkt" /> {u.before.short} <i className="punkt neu" /> {u.after.short}. </> : "Zusätzliche Google-Klicks in 28 Tagen. "}{sicht === "plus" && "Bei null Klicks im ersten Zeitraum gibt es keinen Prozentwert. "}Quelle: Google Search Console</figcaption>
    </figure>
  );
}
