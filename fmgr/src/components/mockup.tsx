import Image from "next/image";
import { entwurfBild } from "@/assets/entwuerfe";
import type { Design } from "@/config/designs";
/** Vorschau eines Designkonzepts auf Desktop und Smartphone. */
export function Mockup({ d, gross = false, zuerst = false, nur }: { d: Pick<Design, "slug" | "name" | "idee">; gross?: boolean; /** Im sichtbaren Bereich beim Laden */ zuerst?: boolean; nur?: "d" | "m" }) {
  const b = entwurfBild[d.slug];
  const z = gross ? "(min-width: 62rem) 60vw, 94vw" : "(min-width: 75rem) 25rem, (min-width: 48rem) 44vw, 92vw";
  return (
    <div className={`mock${nur ? ` nur-${nur}` : ""}`}>
      {nur !== "m" && <div className="mock-d"><Image src={b.d} alt={`Designkonzept ${d.name} am Desktop`} sizes={z} {...(zuerst && { priority: true })} /></div>}
      {nur !== "d" && <div className="mock-m"><Image src={b.m} alt={nur === "m" ? `Designkonzept ${d.name} auf dem Smartphone` : ""} sizes={nur === "m" ? "20rem" : gross ? "14vw" : "7rem"} /></div>}
    </div>
  );
}
