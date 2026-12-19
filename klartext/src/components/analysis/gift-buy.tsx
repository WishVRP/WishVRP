"use client";

import { useState } from "react";
import { Icon } from "../icons";
import { startCheckoutRequest } from "./waiver-fetch";

/** Paket kaufen – wahlweise für sich selbst oder als Geschenk mit Geschenkkarte (PDF). */
export function GiftBuy({ product, priceLabel, askEmail, defaultEmail, initialGift = false }: { product: string; priceLabel: string; askEmail: boolean; defaultEmail?: string | null; initialGift?: boolean }) {
  const [gift, setGift] = useState(initialGift);
  const [to, setTo] = useState("");
  const [from, setFrom] = useState("");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState(defaultEmail ?? "");
  const [waiver, setWaiver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buy = async () => {
    setError(null);
    if (!waiver) return setError("Bitte bestätige den Hinweis zum sofortigen Beginn.");
    setBusy(true);
    try {
      await startCheckoutRequest({ product, email: email.trim() || undefined, waiver, gift: gift ? { to, from, message } : undefined });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Fehler");
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <fieldset className="grid grid-cols-2 gap-2" aria-label="Für wen?">
        {[
          [false, "Für mich"],
          [true, "Als Geschenk"],
        ].map(([v, l]) => (
          <label key={String(v)} className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm transition ${gift === v ? "border-violet/60 bg-violet/10 text-fg" : "border-white/10 text-muted hover:border-white/20"}`}>
            <input type="radio" name="gift-mode" className="sr-only" checked={gift === v} onChange={() => setGift(v as boolean)} />
            {v ? <Icon name="sparkle" className="h-4 w-4" /> : <Icon name="user" className="h-4 w-4" />} {l as string}
          </label>
        ))}
      </fieldset>
      {gift && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="gift-to" className="label">Für (Vorname)</label>
            <input id="gift-to" className="input" maxLength={60} value={to} onChange={(e) => setTo(e.target.value)} placeholder="z. B. Lena" />
          </div>
          <div>
            <label htmlFor="gift-from" className="label">Von</label>
            <input id="gift-from" className="input" maxLength={60} value={from} onChange={(e) => setFrom(e.target.value)} placeholder="z. B. Sarah" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="gift-message" className="label">Persönliche Nachricht (optional)</label>
            <textarea id="gift-message" className="input min-h-20" maxLength={300} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Für deine nächsten großen Fragen ♡" />
            <p className="help">Erscheint auf der Geschenkkarte (PDF). Wir senden nichts an die beschenkte Person – du entscheidest, wie du die Karte übergibst.</p>
          </div>
        </div>
      )}
      {askEmail && (
        <div>
          <label htmlFor="gift-email" className="label">Deine E-Mail für Bestätigung{gift ? " und Geschenkkarte" : " und Code"} (optional)</label>
          <input id="gift-email" type="email" autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
      )}
      <label className="flex cursor-pointer items-start gap-3 text-xs leading-relaxed text-muted">
        <input type="checkbox" className="mt-0.5 h-4 w-4 shrink-0 accent-violet" checked={waiver} onChange={(e) => setWaiver(e.target.checked)} />
        <span>
          Ich verlange ausdrücklich, dass KLARTEXT vor Ablauf der Widerrufsfrist mit der Bereitstellung des Codes beginnt. Mir ist bekannt, dass ich
          dadurch mein Widerrufsrecht verliere, sobald der Code bereitgestellt wird.
        </span>
      </label>
      <button type="button" onClick={buy} disabled={busy} className="btn-primary w-full py-4 text-base">
        {busy ? "Weiterleitung zur sicheren Zahlung …" : gift ? `Als Geschenk kaufen – ${priceLabel}` : `Paket kaufen – ${priceLabel}`}
        {!busy && <Icon name="lock" className="h-4 w-4" />}
      </button>
      {error && <p className="text-sm text-danger" role="alert">{error}</p>}
    </div>
  );
}
