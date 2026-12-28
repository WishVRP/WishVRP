import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { LoginForm } from "@/components/intern/login";
import { currentUser } from "@/lib/session";
export const metadata: Metadata = { title: "Anmelden – FMGR", robots: { index: false, follow: false } };
export default async function Page() {
  const u = await currentUser();
  if (u) redirect(u.role === "admin" ? "/intern/" : "/portal/");
  return <><div className="intern-kopf"><div className="w" /></div><div className="w intern"><div className="konto stapel"><h1>Anmelden</h1><p className="leise">Für Kunden mit laufendem Projekt. Ihren Zugang erhalten Sie per Einladung.</p><LoginForm /></div></div></>;
}
