import Link from "next/link";
import { Icon2 } from "./ui/icons2";
import { wege, type Kontaktdaten } from "@/config/kontakt";
/** Zeigt nur Wege, für die Daten hinterlegt sind. */
export function Kontaktwege({ k, rueckruf }: { k: Kontaktdaten; rueckruf: boolean }) {
  return (
    <ul className="kontaktwege">
      {wege(k).map(([ic, name, wert, href]) => <li key={name}><a href={href} rel={ic === "chat" ? "noopener noreferrer" : undefined}><Icon2 name={ic} /><span><strong>{name}</strong>{wert}</span></a></li>)}
      <li><Link href="/projektanfrage/?art=direkt"><Icon2 name="direkt" /><span><strong>Projekt anfragen</strong>Drei Angaben genügen</span></Link></li>
      {rueckruf && <li><a href="#nachricht"><Icon2 name="rueckruf" /><span><strong>Rückruf</strong>Telefonnummer im Formular angeben</span></a></li>}
    </ul>
  );
}
