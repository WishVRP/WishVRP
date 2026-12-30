import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { LoginForm } from "@/components/intern/login";
import { currentUser } from "@/lib/session";
export const metadata: Metadata = { title: "Anmelden – FMGR", robots: { index: false, follow: false } };
export default async function Page({ searchParams }: PageProps<"/anmelden">) {
  const u = await currentUser();
  if (u) redirect(u.role === "admin" ? "/intern/" : "/portal/");
  return <><div className="intern-kopf"><div className="w" /></div><div className="w intern"><div className="konto stapel"><h1>Anmelden</h1><p className="leise">Für Kunden mit laufendem Projekt. Hier sehen Sie Projektstand, Dateien und Nachrichten.</p>{(await searchParams).neu && <p className="hinweis" role="status">Ihr neues Passwort gilt ab sofort. Bitte melden Sie sich an.</p>}<LoginForm /><p className="konto-links"><Link href="/passwort/">Passwort vergessen?</Link><Link href="/zugang/">Zugang einrichten</Link></p></div></div></>;
}
