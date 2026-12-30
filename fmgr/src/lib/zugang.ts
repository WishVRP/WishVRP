import "server-only";
import { auth } from "./auth";
import { one } from "./db";
import { hasAccount, invite } from "./invite";

/** Passwort vergessen. Ob es ein Konto gibt, verrät die Antwort nie; der Aufrufer zeigt immer denselben Text. */
export async function resetAnfordern(email: string) {
  if (await hasAccount(email)) await auth.api.requestPasswordReset({ body: { email } });
}
/** Registrierung für bestehende Kunden: Nur zu einer hinterlegten Kundenadresse mit angenommenem Auftrag geht eine persönliche Einladung hinaus. */
export async function zugangAnfordern(email: string): Promise<"einladung" | "reset" | "nichts"> {
  const e = email.toLowerCase();
  if (await hasAccount(e)) { await resetAnfordern(e); return "reset"; }
  const p = await one<{ id: string }>("select p.id from projects p join customers c on c.id=p.customer_id where lower(c.email)=$1 and p.status in ('angenommen','materialien_fehlen','in_bearbeitung','kundenfreigabe','korrekturphase','abgeschlossen') order by p.created_at desc limit 1", [e]);
  if (!p) return "nichts";
  await invite(e, "kunde", p.id);
  return "einladung";
}
/** true: Passwort gesetzt, alle bisherigen Sitzungen beendet. */
export async function passwortSetzen(token: string, passwort: string): Promise<boolean> {
  try { return (await auth.api.resetPassword({ body: { newPassword: passwort, token } })).status; } catch { return false; }
}
