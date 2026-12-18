"use client";

import { useState } from "react";
import { Icon } from "../icons";

/** Startet den Checkout serverseitig und leitet zu Stripe (bzw. Testzahlung) weiter. */
export function BuyButton({ label, token, product, askEmail, defaultEmail }: { label: string; token?: string; product?: string; askEmail?: boolean; defaultEmail?: string | null }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState(defaultEmail ?? "");
  const [waiver, setWaiver] = useState(false);

  const buy = async () => {
    if (!waiver) {
      setError("Bitte bestätige den Hinweis zum sofortigen Beginn.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout/", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ token, product, email: email.trim() || undefined, waiver }),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) throw new Error(data.error ?? "Die Zahlung konnte nicht gestartet werden.");
      window.location.assign(data.url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Fehler");
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      {askEmail && (
        <div>
          <label htmlFor="buy-email" className="label">E-Mail für Zahlungsbestätigung und Link (optional)</label>
          <input id="buy-email" type="email" autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="du@beispiel.de" />
          <p className="help">Wir senden dir den Zugangslink zu deinem Bericht. Kein Newsletter.</p>
        </div>
      )}
      <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-muted">
        <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-violet" checked={waiver} onChange={(e) => setWaiver(e.target.checked)} />
        <span>
          Ich verlange ausdrücklich, dass KLARTEXT vor Ablauf der Widerrufsfrist mit der Erstellung der digitalen Inhalte beginnt. Mir ist bekannt,
          dass ich dadurch mein Widerrufsrecht verliere, sobald die Inhalte bereitgestellt werden.
        </span>
      </label>
      <button type="button" onClick={buy} disabled={busy} className="btn-primary w-full py-4 text-base">
        {busy ? "Weiterleitung zur sicheren Zahlung …" : label}
        {!busy && <Icon name="lock" className="h-4 w-4" />}
      </button>
      {error && (
        <p className="text-sm text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
