/**
 * Passende Zusatz-Analysen nach einem fertigen Bericht.
 * `field`: Freitext-Frage der Ziel-Analyse, die mit der Zusammenfassung aus dem Bericht vorausgefüllt wird
 * (bearbeitbar; es werden keine zusätzlichen Daten gespeichert – die Zusammenfassung liegt ohnehin im Bericht).
 */
export interface CrossSell {
  target: string;
  field: string | null;
  headline: string;
  text: string;
}

export const CROSS_SELL: Record<string, CrossSell[]> = {
  "relationship-check": [
    { target: "message-decoder", field: "context", headline: "Beschäftigt dich eine konkrete Nachricht?", text: "Der Message Decoder ordnet sie ein und schlägt dir drei Antworten vor – passend zu eurer Situation." },
    { target: "redflag-analyzer", field: "situation", headline: "Unsicher, ob ein Verhalten eine Grenze überschreitet?", text: "Der RedFlag Analyzer stellt Missverständnis und Warnsignal fair nebeneinander." },
  ],
  "message-decoder": [
    { target: "relationship-check", field: "situation", headline: "Geht es um mehr als diese eine Nachricht?", text: "Der Beziehungs-Check schaut auf eure Muster, Bedürfnisse und das nächste Gespräch." },
  ],
  "redflag-analyzer": [
    { target: "relationship-check", field: "situation", headline: "Wie geht es mit euch weiter?", text: "Der Beziehungs-Check hilft dir, das nächste Gespräch vorzubereiten – mit konkreten Formulierungen." },
  ],
  "personality-discovery": [
    { target: "life-direction", field: null, headline: "Was heißt das für deine Ziele?", text: "Life Direction macht aus deinen Stärken eine Prioritätenliste und einen 30-Tage-Plan." },
  ],
  "life-direction": [
    { target: "personality-discovery", field: null, headline: "Warum fällt dir manches schwerer als anderes?", text: "Personality Discovery zeigt Stärken, blinde Flecken und Muster hinter deinen Entscheidungen." },
  ],
  "glowup-analyzer": [
    { target: "life-direction", field: null, headline: "Mehr als ein neuer Look?", text: "Life Direction ordnet Beruf, Gewohnheiten und Ziele – mit einem realistischen 30-Tage-Plan." },
  ],
};

export function crossSellFor(source: string, target: string): CrossSell | null {
  return CROSS_SELL[source]?.find((c) => c.target === target) ?? null;
}
