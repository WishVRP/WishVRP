"use client";
import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
export function LoginForm() {
  const [step, setStep] = useState<"pw" | "totp">("pw"), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  async function go(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setErr("");
    const f = new FormData(e.currentTarget);
    if (step === "pw") {
      const r = await authClient.signIn.email({ email: String(f.get("email")), password: String(f.get("password")) });
      setBusy(false);
      if (r.error) return setErr(r.error.status === 429 ? "Zu viele Versuche. Bitte warten Sie fünf Minuten." : r.error.status === 401 ? "E-Mail-Adresse oder Passwort stimmen nicht." : "Die Anmeldung ist gerade gestört. Bitte versuchen Sie es in einigen Minuten erneut.");
      if ((r.data as { twoFactorRedirect?: boolean }).twoFactorRedirect) return setStep("totp");
    } else {
      const code = String(f.get("code")).trim();
      const r = /^\d{6}$/.test(code) ? await authClient.twoFactor.verifyTotp({ code }) : await authClient.twoFactor.verifyBackupCode({ code });
      setBusy(false);
      if (r.error) return setErr(r.error.status === 429 ? "Zu viele Versuche. Bitte warten Sie fünf Minuten." : "Der Code stimmt nicht oder ist abgelaufen.");
    }
    location.assign("/anmelden/");
  }
  return (
    <form onSubmit={go}>
      {step === "pw" ? <>
        <div className="feld"><label htmlFor="l-e">E-Mail-Adresse</label><input id="l-e" name="email" type="email" className="eingabe" autoComplete="username" required /></div>
        <div className="feld"><label htmlFor="l-p">Passwort</label><input id="l-p" name="password" type="password" className="eingabe" autoComplete="current-password" required /></div>
      </> : <div className="feld"><label htmlFor="l-c">Code aus Ihrer Authenticator-App</label><input key="c" id="l-c" name="code" className="eingabe" inputMode="numeric" autoComplete="one-time-code" autoFocus required /><p className="hilfe">Oder ein Wiederherstellungscode.</p></div>}
      {err && <p role="alert" className="feld-fehler">{err}</p>}
      <button className="knopf" disabled={busy}>{busy ? "Bitte warten …" : step === "pw" ? "Anmelden" : "Code bestätigen"}</button>
    </form>
  );
}
export function LogoutButton() { return <button type="button" className="knopf zweit" style={{ minHeight: "2.5rem" }} onClick={async () => { await authClient.signOut(); location.assign("/anmelden/"); }}>Abmelden</button>; }
