import Link from "next/link";
import type { Metadata } from "next";
import { LogoutButton } from "@/components/intern/login";
import { requireAdmin } from "@/lib/session";
export const metadata: Metadata = { title: "Intern – FMGR", robots: { index: false, follow: false } };
export default async function Layout({ children }: { children: React.ReactNode }) {
  const u = await requireAdmin();
  const nav = [["/intern/", "Übersicht"], ["/intern/anfragen/", "Anfragen"], ["/intern/kunden/", "Kunden"], ["/intern/projekte/", "Projekte"], ["/intern/support/", "Support"], ["/intern/auswertung/", "Auswertung"], ["/intern/inhalte/", "Inhalte"], ["/intern/redaktion/", "Redaktion"], ["/intern/seiten/", "Seiten"], ["/intern/kalkulator/", "Kalkulator"], ["/intern/postfach/", "Postausgang"], ["/intern/einstellungen/", "Betrieb"]];
  return <><div className="intern-kopf dunkel"><div className="w"><div className="reihe" style={{ justifyContent: "space-between" }}><span>Angemeldet: {u.name}</span><LogoutButton /></div><nav aria-label="Intern"><ul>{nav.map(([h, l]) => <li key={h}><Link href={h}>{l}</Link></li>)}</ul></nav></div></div><div className="w intern">{children}</div></>;
}
