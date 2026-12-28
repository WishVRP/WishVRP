"use client";
import { useState, type FormEvent } from "react";
import { renderSVG } from "uqr";
import { authClient } from "@/lib/auth-client";
export function MfaSetup() {
  const [d, setD] = useState<{ uri: string; codes: string[] } | null>(null), [err, setErr] = useState("");
  async function start(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr("");
    const r = await authClient.twoFactor.enable({ password: String(new FormData(e.currentTarget).get("password")) });
    if (r.error || !r.data) return setErr(r.error?.code === "INVALID_PASSWORD" ? "Das Passwort stimmt nicht." : "Die Einrichtung hat nicht geklappt. Bitte laden Sie die Seite neu und versuchen Sie es erneut.");
    const x = r.data as { totpURI: string; backupCodes: string[] };
    setD({ uri: x.totpURI, codes: x.backupCodes });
  }
  async function verify(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setErr("");
    const r = await authClient.twoFactor.verifyTotp({ code: String(new FormData(e.currentTarget).get("code")).trim() });
    if (r.error) return setErr("Der Code stimmt nicht. Prüfen Sie auch die Uhrzeit Ihres Geräts.");
    location.assign("/anmelden/");
  }
  if (!d) return <form onSubmit={start}><div className="feld"><label htmlFor="m-p">Passwort zur Bestätigung</label><input id="m-p" name="password" type="password" autoComplete="current-password" className="eingabe" required /></div>{err && <p role="alert" className="feld-fehler">{err}</p>}<button className="knopf">Zweiten Faktor einrichten</button></form>;
  return (
    <form onSubmit={verify}>
      <p>1. Scannen Sie den Code mit Ihrer Authenticator-App.</p>
      {/* SVG entsteht lokal aus der eigenen Anmeldeadresse, kein fremder Inhalt */}
      <div className="qr" role="img" aria-label="QR-Code für die Authenticator-App" dangerouslySetInnerHTML={{ __html: renderSVG(d.uri, { pixelSize: 5 }) }} />
      <p className="klein">Schlüssel zum Eintippen: <code data-testid="secret">{new URL(d.uri).searchParams.get("secret")}</code></p>
      <p>2. Bewahren Sie diese Wiederherstellungscodes sicher auf:</p>
      <pre className="klartext">{d.codes.join("\n")}</pre>
      <div className="feld"><label htmlFor="m-c">3. Aktueller Code aus der App</label><input id="m-c" name="code" inputMode="numeric" autoComplete="one-time-code" className="eingabe" required /></div>
      {err && <p role="alert" className="feld-fehler">{err}</p>}<button className="knopf">Bestätigen und abschließen</button>
    </form>
  );
}
