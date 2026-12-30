import Image from "next/image";
import Link from "next/link";
import { gruender as g } from "@/config/gruender";
import { Icon2 } from "./ui/icons2";

const punkte = [
  ["person", "Persönlicher Ansprechpartner", "Von der ersten Frage bis zur Übergabe."], ["direkt", "Direkte Kommunikation", "Ihre Nachricht landet bei mir, nicht in einer Warteschlange."],
  ["ablauf", "Transparente Abwicklung", "Sie sehen den Stand und die Vorschau, bevor etwas online geht."], ["preis", "Klare Festpreise", "Mehrkosten gibt es nur nach Ihrem Ja."], ["anfragen", "Verständliche Erklärungen", "Ohne Fachbegriffe, wo es auch einfach geht."],
] as const;

export function Portraet() {
  return (
    <div className="portraet">
      {g.foto ? <Image src={g.foto.src} width={g.foto.w} height={g.foto.h} alt={`${g.name}, ${g.rolle}`} sizes="(min-width: 62rem) 30vw, 90vw" />
        : <div className="initialen" aria-hidden="true"><svg viewBox="0 0 200 200" fill="none"><path d="M118 22A80 80 0 1 0 178 82" stroke="currentColor" strokeWidth="9" /><path d="M158 158l28 28" stroke="currentColor" strokeWidth="15" /></svg><b>{g.initialen}</b></div>}
      <p><strong>{g.name}</strong><span>{g.rolle}</span></p>
    </div>
  );
}

/** Startseite: kurz. Über FMGR: „lang“ ergänzt, wie Aufträge zustande kommen. */
export function Gruender({ lang = false }: { lang?: boolean }) {
  return (
    <section className="sek papier" aria-labelledby="gruender"><div className="w gruender">
      <Portraet />
      <div className="stapel">
        <h2 id="gruender">Wer hinter FMGR steckt.</h2>
        <p className="vor">Ich habe FMGR gegründet, weil professionelle Websites und gute Online-Sichtbarkeit auch für kleine Unternehmen bezahlbar sein sollten.</p>
        <p>Bei mir wissen Sie von Anfang an, was Sie bekommen, was es kostet und wer sich um Ihr Projekt kümmert. Sie schreiben mir, ich antworte. Passt Ihr Vorhaben in kein Paket oder brauchen Sie gar keine neue Website, sage ich Ihnen das.</p>
        {lang && <p>Der Preis steht im Angebot, bevor Sie sich entscheiden. Sie prüfen das Ergebnis in Ruhe, und nach der Übergabe gehört alles Ihnen. Ob wir danach weiter zusammenarbeiten, entscheiden Sie.</p>}
        <ul className="gr-punkte">{punkte.map(([i, t, x]) => <li key={t}><Icon2 name={i} /><p><strong>{t}</strong>{x}</p></li>)}</ul>
        <p className="reihe"><Link className="knopf" href="/kontakt/">Persönlich Kontakt aufnehmen</Link>{!lang && <Link className="pfeil-link" href="/ueber-uns/">Mehr über FMGR <span aria-hidden="true">→</span></Link>}</p>
      </div>
    </div></section>
  );
}
