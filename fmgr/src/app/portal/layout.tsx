import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { LogoutButton } from "@/components/intern/login";
import { currentUser } from "@/lib/session";
export const metadata: Metadata = { title: "Ihr Projekt – FMGR", robots: { index: false, follow: false } };
export default async function Layout({ children }: { children: React.ReactNode }) {
  const u = await currentUser();
  if (!u) redirect("/anmelden/");
  return <><div className="intern-kopf dunkel"><div className="w reihe" style={{ justifyContent: "space-between" }}><span>Guten Tag {u.name}</span><nav aria-label="Kundenbereich" className="reihe"><Link href="/portal/">Meine Projekte</Link><Link href="/sicherheit/">Zweiter Faktor</Link><LogoutButton /></nav></div></div><div className="w intern">{children}</div></>;
}
