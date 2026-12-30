"use client";
import { useActionState } from "react";
import type { KontoState } from "@/app/passwort/actions";
export function AdresseForm({ action, knopf, fertig }: { action: (s: KontoState, f: FormData) => Promise<KontoState>; knopf: string; fertig: string }) {
  const [s, a, laeuft] = useActionState(action, {});
  if (s.ok) return <p className="hinweis" role="status">{fertig}</p>;
  return <form action={a} noValidate><div className="feld"><label htmlFor="z-email">E-Mail-Adresse</label><input id="z-email" name="email" type="email" className="eingabe" autoComplete="email" defaultValue={s.email} aria-invalid={!!s.error} aria-describedby={s.error ? "z-fehler" : undefined} /></div>{s.error && <p className="feld-fehler" id="z-fehler" role="alert">{s.error}</p>}<button className="knopf" disabled={laeuft}>{laeuft ? "Bitte warten …" : knopf}</button></form>;
}
export function PasswortForm({ action }: { action: (s: KontoState, f: FormData) => Promise<KontoState> }) {
  const [s, a, laeuft] = useActionState(action, {});
  return <form action={a} noValidate><div className="feld"><label htmlFor="p-1">Neues Passwort</label><input id="p-1" name="p1" type="password" className="eingabe" autoComplete="new-password" aria-invalid={!!s.error} aria-describedby="p-hilfe" /><p className="hilfe" id="p-hilfe">Mindestens 12 Zeichen</p></div><div className="feld"><label htmlFor="p-2">Passwort wiederholen</label><input id="p-2" name="p2" type="password" className="eingabe" autoComplete="new-password" aria-invalid={!!s.error} /></div>{s.error && <p className="feld-fehler" role="alert">{s.error}</p>}<button className="knopf" disabled={laeuft}>{laeuft ? "Bitte warten …" : "Passwort speichern"}</button></form>;
}
