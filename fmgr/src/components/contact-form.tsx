"use client";
import Link from "next/link";
import { useActionState, useEffect, useRef } from "react";
import { sendContact } from "@/app/kontakt/actions";
export function ContactForm({ rueckruf }: { rueckruf?: boolean }) {
  const [s, action, pending] = useActionState(sendContact, { errors: {}, values: {} }), msg = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (s.ok || s.error) msg.current?.focus(); else { const k = Object.keys(s.errors)[0]; if (k) document.getElementById(`k-${k}`)?.focus(); } }, [s]);
  if (s.ok) return <p className="hinweis" ref={msg} tabIndex={-1} role="status">{s.ok}</p>;
  const e = (k: string) => s.errors[k] && <p className="feld-fehler" id={`ke-${k}`}>{s.errors[k]}</p>;
  const a = (k: string) => ({ id: `k-${k}`, name: k, "aria-invalid": !!s.errors[k], "aria-describedby": s.errors[k] ? `ke-${k}` : undefined, defaultValue: s.values[k] });
  return (
    <form action={action} noValidate className="stapel" key={JSON.stringify(s.values)}>
      {s.error && <p className="hinweis warnung" ref={msg} tabIndex={-1} role="alert">{s.error}</p>}
      <div className="vh" aria-hidden="true"><label>Bitte leer lassen<input name="website_bestaetigen" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="feld"><label htmlFor="k-name">Ihr Name</label><input className="eingabe" autoComplete="name" {...a("name")} />{e("name")}</div>
      <div className="feld"><label htmlFor="k-email">E-Mail-Adresse</label><input className="eingabe" type="email" autoComplete="email" {...a("email")} />{e("email")}</div>
      <div className="feld"><label htmlFor="k-text">Worum geht es?</label><textarea className="eingabe" maxLength={4000} {...a("text")} /><p className="hilfe">Bitte keine Passwörter.</p>{e("text")}</div>
      {rueckruf && <div className="feld"><label htmlFor="k-phone">Telefon für einen Rückruf <span style={{ fontWeight: 400 }}>(freiwillig)</span></label><input className="eingabe" type="tel" autoComplete="tel" {...a("phone")} />{e("phone")}</div>}
      <div className="wahl"><label><input type="checkbox" id="k-privacy" name="privacy" value="ja" defaultChecked={s.values.privacy === "ja"} aria-invalid={!!s.errors.privacy} aria-describedby={s.errors.privacy ? "ke-privacy" : undefined} /><span>Ich habe die <Link href="/datenschutz/">Datenschutzhinweise</Link> gelesen.</span></label></div>{e("privacy")}
      <button className="knopf" disabled={pending}>{pending ? "Wird gesendet …" : "Nachricht senden"}</button>
    </form>
  );
}
