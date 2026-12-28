"use client";
import { useRouter } from "next/navigation";
/** Kurzes Eingabefeld auf anderen Seiten. Ohne JavaScript führt das Formular einfach zur Prüfseite. */
export function MiniCheck({ id = "mini-url", button = "Jetzt kostenlos prüfen" }: { id?: string; button?: string }) {
  const router = useRouter();
  return (
    <form className="mini-check keindruck" action="/seo-check/" onSubmit={(e) => { e.preventDefault(); const v = String(new FormData(e.currentTarget).get("u") ?? "").trim(); router.push(`/seo-check/${v ? `#pruefen=${encodeURIComponent(v)}` : ""}`); }}>
      <label htmlFor={id} style={{ fontWeight: 700 }}>Ihre Website</label>
      <input id={id} name="u" className="eingabe" type="text" inputMode="url" autoComplete="url" autoCapitalize="none" spellCheck={false} placeholder="ihre-firma.de" />
      <button className="knopf" type="submit">{button} <span className="pf" aria-hidden="true">→</span></button>
    </form>
  );
}
