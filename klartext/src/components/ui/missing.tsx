/** Sichtbarer Platzhalter für noch fehlende, rechtlich zu prüfende oder vom Betreiber zu liefernde Angaben. */
export function Missing({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-md border border-dashed border-pink/50 bg-pink/10 px-1.5 py-0.5 font-mono text-[0.85em] text-pink" data-missing>
      [FEHLT: {children}]
    </span>
  );
}

export function LegalDraftNotice() {
  return (
    <div className="mb-10 rounded-2xl border border-pink/40 bg-pink/10 p-5 text-sm leading-relaxed text-fg">
      <strong>Entwurf / technischer Platzhalter.</strong> Dieser Text ist nicht rechtlich geprüft und muss vor dem Livegang von einer
      fachkundigen Stelle (z. B. Rechtsanwalt oder Datenschutzbeauftragte) erstellt bzw. freigegeben werden. Markierte Stellen [FEHLT] sind vom
      Betreiber zu ergänzen.
    </div>
  );
}
