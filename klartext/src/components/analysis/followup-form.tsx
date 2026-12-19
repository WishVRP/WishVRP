"use client";

import { useState } from "react";
import { Icon } from "../icons";
import { startCheckoutRequest } from "./waiver-fetch";

/** Bezahlte Nachfrage zum fertigen Bericht */
export function FollowupForm({ token, priceLabel, askEmail, defaultEmail }: { token: string; priceLabel: string; askEmail: boolean; defaultEmail?: string | null }) {
  const [question, setQuestion] = useState("");
  const [email, setEmail] = useState(defaultEmail ?? "");
  const [waiver, setWaiver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const max = 1000;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (question.trim().length < 10) return setError("Bitte formuliere deine Frage etwas ausführlicher.");
    if (!waiver) return setError("Bitte bestätige den Hinweis zum sofortigen Beginn.");
    setBusy(true);
    try {
      await startCheckoutRequest({ token, followup: question, email: email.trim() || undefined, waiver });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Fehler");
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label htmlFor="followup-question" className="label">Deine Frage zum Bericht</label>
        <textarea
          id="followup-question"
          className="input min-h-28"
          maxLength={max}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Zum Beispiel: Wie spreche ich das an, wenn er wieder sagt, es sei alles in Ordnung?"
        />
        <p className="help flex justify-between">
          <span>Die Antwort bezieht sich auf deinen Bericht. Deine ursprünglichen Eingaben bleiben gelöscht.</span>
          <span>{question.length}/{max}</span>
        </p>
      </div>
      {askEmail && (
        <div>
          <label htmlFor="followup-email" className="label">E-Mail für die Zahlungsbestätigung (optional)</label>
          <input id="followup-email" type="email" autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
      )}
      <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-muted">
        <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-violet" checked={waiver} onChange={(e) => setWaiver(e.target.checked)} />
        <span>
          Ich verlange ausdrücklich, dass KLARTEXT vor Ablauf der Widerrufsfrist mit der Erstellung beginnt. Mir ist bekannt, dass ich dadurch mein
          Widerrufsrecht verliere, sobald die Antwort bereitgestellt wird.
        </span>
      </label>
      <button type="submit" className="btn-primary w-full sm:w-auto" disabled={busy}>
        {busy ? "Weiterleitung zur sicheren Zahlung …" : `Frage stellen – ${priceLabel}`} {!busy && <Icon name="lock" className="h-4 w-4" />}
      </button>
      {error && <p className="text-sm text-danger" role="alert">{error}</p>}
    </form>
  );
}
