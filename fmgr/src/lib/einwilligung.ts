import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { abs } from "@/config/site";
import { one, q } from "./db";
import { sendMail } from "./mail";
import { vorlagen } from "./vorlagen";
/** Wortlaut der freiwilligen Einwilligung. Wird mit jeder Zustimmung gespeichert, damit nachvollziehbar bleibt, wozu jemand Ja gesagt hat. */
export const WERBETEXT = "Ich möchte gelegentlich praktische Hinweise von FMGR zu Websites, SEO und GEO per E-Mail erhalten. Die Einwilligung ist freiwillig und jederzeit widerrufbar.";
const hash = (t: string) => createHash("sha256").update(t).digest("hex");
/** Doppelte Bestätigung: Erst der Klick in der E-Mail macht die Einwilligung gültig. */
export async function einwilligungAnfragen(email: string) {
  if (await one("select 1 from consents where email=lower($1) and revoked_at is null and (confirmed_at is not null or created_at > now() - interval '1 day')", [email])) return;
  const token = randomBytes(32).toString("base64url");
  await q("insert into consents(email,purpose,wording,token_hash) values (lower($1),'hinweise',$2,$3)", [email, WERBETEXT, hash(token)]);
  await sendMail({ to: email, ...vorlagen.einwilligung({ url: abs(`/einwilligung/${token}/`) }) });
}
export type Zustimmung = { id: string; email: string; wording: string; confirmed_at: Date | null; revoked_at: Date | null };
export const zustimmung = (token: string) => one<Zustimmung>("select id,email,wording,confirmed_at,revoked_at from consents where token_hash=$1 and (confirmed_at is not null or created_at > now() - interval '7 days')", [hash(token)]);
export const bestaetigen = (token: string) => q("update consents set confirmed_at=now() where token_hash=$1 and confirmed_at is null and revoked_at is null and created_at > now() - interval '7 days'", [hash(token)]);
export const widerrufen = (token: string) => q("update consents set revoked_at=now() where token_hash=$1 and revoked_at is null", [hash(token)]);
