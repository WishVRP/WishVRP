"use client";
import { useState } from "react";
const data = {
  vorher: {
    title: "Willkommen", text: "Herzlich willkommen auf unserer Internetseite. Wir freuen uns über Ihren Besuch und wünschen Ihnen viel Spaß beim Stöbern.",
    gruende: [["Der Titel nennt kein Angebot.", "„Willkommen“ passt zu jeder Website der Welt."], ["Die Beschreibung beantwortet nichts.", "Dauer, Preis und Teilnehmerzahl fehlen."], ["Der nächste Schritt ist offen.", "Kann man buchen, anrufen oder nur lesen?"]],
  },
  nachher: {
    title: "Schmiedekurs zu zweit – Ablauf, Termine und Preis", text: "An einem Tag schmieden Sie zu zweit Ihr eigenes Messer. Acht Stunden, Material inklusive, keine Vorkenntnisse nötig. Freie Termine ansehen.",
    gruende: [["Das Angebot steht vorn.", "Wer einen Kurs für zwei sucht, erkennt ihn sofort."], ["Drei Fragen sind schon beantwortet.", "Dauer, Material und Vorkenntnisse stehen im Text."], ["Der nächste Schritt ist klar.", "„Freie Termine ansehen“ sagt, was nach dem Klick kommt."]],
  },
} as const;
export function SnippetCompare() {
  const [v, setV] = useState<keyof typeof data>("vorher");
  const d = data[v];
  return (
    <div className="vergleich">
      <div className="umschalter" role="group" aria-label="Suchvorschau umschalten">
        <button type="button" aria-pressed={v === "vorher"} onClick={() => setV("vorher")}>Vorher</button>
        <button type="button" aria-pressed={v === "nachher"} onClick={() => setV("nachher")}>Nachher</button>
      </div>
      <div className="stapel" aria-live="polite">
        <div className="treffer">
          <div className="tr-kopf"><span className="tr-icon" aria-hidden="true">M</span><span>Musterschmiede<br /><span className="tr-pfad">musterschmiede.example{v === "nachher" ? " › kurse › zu-zweit" : ""}</span></span></div>
          <p className="tr-titel">{d.title}</p>
          <p className="tr-text">{d.text}</p>
        </div>
        <p className="leise klein">Nachgestellte Vorschau eines erfundenen Betriebs. Google kann Titel und Text anders anzeigen oder selbst wählen.</p>
      </div>
      <ul className="gruende">{d.gruende.map(([a, b]) => <li key={a}><strong>{a}</strong>{b}</li>)}</ul>
    </div>
  );
}
