import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Seite nicht gefunden – FMGR", robots: { index: false } };
export default function NotFound() {
  return <section className="seitenkopf dunkel" style={{ minHeight: "80vh" }}><div className="w"><p className="marke-zeile leise">Fehler 404</p><h1>Unter dieser Adresse findet auch die Lupe nichts</h1><p className="vor">Vielleicht ist der Link veraltet oder ein Buchstabe vertauscht. Diese Wege führen weiter:</p><ul className="liste" style={{ marginTop: "2rem" }}><li><Link href="/wissen/">Thema in der Wissensbibliothek suchen</Link></li><li><Link href="/leistungen/">Leistungen ansehen</Link></li><li><Link href="/seo-check/">Eigene Website prüfen</Link></li><li><Link href="/">Zur Startseite</Link></li></ul></div></section>;
}
