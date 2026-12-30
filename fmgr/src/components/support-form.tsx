"use client";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { supportSenden } from "@/app/support/actions";
import type { Support } from "@/config/katalog";
import { SupportRechner } from "./support-rechner";
export function SupportForm({ s, art, start, test }: { s: Support; art: "buchung" | "verlaengerung"; start: number; test: boolean }) {
  const [st, action, laeuft] = useActionState(supportSenden, { errors: {}, values: {} }), [m, setM] = useState(start), [key, setKey] = useState(""), msg = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- Schlüssel gegen doppeltes Absenden, nur im Browser
  useEffect(() => { setKey(crypto.randomUUID()); }, []);
  useEffect(() => { if (st.ok || st.error) msg.current?.focus(); else { const k = Object.keys(st.errors)[0]; if (k) document.getElementById(k === "months" ? "s-laufzeit" : `s-${k}`)?.focus(); } }, [st]);
  if (st.ok) return <div className="hinweis stapel" ref={msg} tabIndex={-1} role="status"><h2 style={{ fontSize: "1.6rem" }}>Ihre Anfrage ist gespeichert</h2><p>Ihre Nummer: <strong>{st.ok}</strong></p><p>Noch ist nichts gebucht und nichts zu bezahlen. Wir prüfen die Anfrage und bestätigen Laufzeit, Beginn und Preis.</p>{test && <p className="klein">Testbetrieb: Es wurde keine E-Mail verschickt.</p>}</div>;
  const e = (k: string) => st.errors[k] && <p className="feld-fehler" id={`se-${k}`}>{st.errors[k]}</p>;
  const a = (k: string) => ({ id: `s-${k}`, name: k, className: "eingabe", "aria-invalid": !!st.errors[k], "aria-describedby": st.errors[k] ? `se-${k}` : undefined, defaultValue: st.values[k] });
  return (
    <form action={action} noValidate className="stapel" style={{ gap: "2.5rem" }}>
      <input type="hidden" name="key" value={key} /><input type="hidden" name="art" value={art} /><input type="hidden" name="months" value={m} />
      <div className="vh" aria-hidden="true"><label>Bitte leer lassen<input name="website_bestaetigen" tabIndex={-1} autoComplete="off" /></label></div>
      {st.error && <div className="hinweis warnung" ref={msg} tabIndex={-1} role="alert">{st.error}</div>}
      <div id="s-laufzeit" tabIndex={-1}><SupportRechner s={s} wert={m} aendern={setM} ziel={null} />{e("months")}</div>
      <div className="stapel" style={{ maxWidth: "44rem" }} key={JSON.stringify(st.values)}>
        <h2 style={{ fontSize: "clamp(1.5rem,1.2rem + 1vw,2.2rem)" }}>Wer fragt an?</h2>
        <div className="paar"><div className="feld"><label htmlFor="s-company">Firma</label><input autoComplete="organization" {...a("company")} />{e("company")}</div><div className="feld"><label htmlFor="s-name">Ihr Name</label><input autoComplete="name" {...a("name")} />{e("name")}</div></div>
        <div className="feld"><label htmlFor="s-email">Geschäftliche E-Mail-Adresse</label><input type="email" autoComplete="email" {...a("email")} />{e("email")}</div>
        <div className="feld"><label htmlFor="s-projekt">Website oder Projektnummer <span style={{ fontWeight: 400 }}>(freiwillig)</span></label><input {...a("projekt")} />{e("projekt")}</div>
        <div className="feld"><label htmlFor="s-message">Wobei brauchen Sie Hilfe? <span style={{ fontWeight: 400 }}>(freiwillig)</span></label><textarea maxLength={2000} {...a("message")} /><p className="hilfe">Bitte keine Passwörter oder Zugangsdaten.</p>{e("message")}</div>
        <div className="wahl"><label><input type="checkbox" id="s-privacy" name="privacy" value="ja" defaultChecked={st.values.privacy === "ja"} aria-invalid={!!st.errors.privacy} aria-describedby={st.errors.privacy ? "se-privacy" : undefined} /><span>Ich habe die <Link href="/datenschutz/" target="_blank">Datenschutzhinweise</Link> gelesen.</span></label></div>{e("privacy")}
        <p className="leise">Unverbindliche Anfrage. Kosten entstehen erst, wenn wir die Buchung gemeinsam bestätigen.</p>
        <p><button className="knopf" disabled={laeuft}>{laeuft ? "Wird gesendet …" : art === "buchung" ? "Support unverbindlich anfragen" : "Nachbuchung anfragen"}</button></p>
      </div>
    </form>
  );
}
