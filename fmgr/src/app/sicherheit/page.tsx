import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { MfaSetup } from "@/components/intern/mfa";
import { currentUser } from "@/lib/session";
export const metadata: Metadata = { title: "Zweiter Faktor – FMGR", robots: { index: false, follow: false } };
export default async function Page() {
  const u = await currentUser();
  if (!u) redirect("/anmelden/");
  return <><div className="intern-kopf"><div className="w" /></div><div className="w intern"><div className="konto stapel"><h1>Anmeldung absichern</h1>{u.mfa ? <p>Der zweite Faktor ist eingerichtet.</p> : <><p className="leise">{u.role === "admin" ? "Der interne Bereich öffnet sich erst mit zweitem Faktor." : "Empfohlen, aber freiwillig."}</p><MfaSetup /></>}</div></div></>;
}
