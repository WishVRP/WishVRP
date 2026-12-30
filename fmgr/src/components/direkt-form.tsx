"use client";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { submitInquiry, type FormState } from "@/app/projektanfrage/actions";
/** Kürzester Weg zur Anfrage: Name, E-Mail, Anliegen. Alles Weitere klären wir danach. */
export function DirektForm({ plan, id = "d" }: { plan?: string; id?: string }) {
  const [st, action, laeuft] = useActionState<FormState, FormData>(submitInquiry, { errors: {}, values: {} }), [key, setKey] = useState(""), form = useRef<HTMLFormElement>(null);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- Schlüssel gegen doppeltes Absenden, nur im Browser
  useEffect(() => { setKey(crypto.randomUUID()); }, []);
  useEffect(() => { const k = Object.keys(st.errors)[0]; if (k) form.current?.querySelector<HTMLElement>(`[name="${k}"]`)?.focus(); }, [st]);
  const e = (k: string) => st.errors[k] && <p className="feld-fehler" id={`${id}e-${k}`}>{st.errors[k]}</p>;
  const a = (k: string) => ({ id: `${id}-${k}`, name: k, className: "eingabe", defaultValue: st.values[k], "aria-invalid": !!st.errors[k], "aria-describedby": st.errors[k] ? `${id}e-${k}` : undefined });
  return (
    <form ref={form} action={action} noValidate className="stapel direkt-form">
      {st.general && <p className="hinweis warnung" role="alert">{st.general}</p>}
      <input type="hidden" name="key" value={key} /><input type="hidden" name="direkt" value="ja" />{plan && <input type="hidden" name="plan" value={plan} />}
      <div className="vh" aria-hidden="true"><label>Bitte leer lassen<input name="website_bestaetigen" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="paar" key={JSON.stringify(st.values)}><div className="feld"><label htmlFor={`${id}-name`}>Ihr Name</label><input autoComplete="name" {...a("name")} />{e("name")}</div><div className="feld"><label htmlFor={`${id}-email`}>E-Mail-Adresse</label><input type="email" autoComplete="email" {...a("email")} />{e("email")}</div></div>
      <div className="feld"><label htmlFor={`${id}-goal`}>Was haben Sie vor?</label><textarea maxLength={2000} rows={4} {...a("goal")} /><p className="hilfe">Ein, zwei Sätze genügen. Bitte keine Passwörter.</p>{e("goal")}</div>
      <div className="feld"><label htmlFor={`${id}-domain`}>Bisherige Website <span style={{ fontWeight: 400 }}>(freiwillig)</span></label><input inputMode="url" placeholder="ihre-firma.de" {...a("domain")} />{e("domain")}</div>
      <div className="wahl"><label><input type="checkbox" name="privacy" value="ja" defaultChecked={st.values.privacy === "ja"} aria-invalid={!!st.errors.privacy} /><span>Ich habe die <Link href="/datenschutz/" target="_blank">Datenschutzhinweise</Link> gelesen. Sie dürfen meine Angaben nutzen, um diese Anfrage zu beantworten.</span></label></div>{e("privacy")}
      {plan && <p className="klein leise">Ihre bisherige Auswahl schicken wir mit. Sie müssen nichts noch einmal eintippen.</p>}
      <p><button className="knopf" disabled={laeuft}>{laeuft ? "Wird gesendet …" : "Unverbindlich anfragen"}</button></p>
    </form>
  );
}
