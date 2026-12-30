import Link from "next/link";
import type { Metadata } from "next";
import { PasswortForm } from "@/components/intern/adresse-form";
import { passwortNeu } from "../actions";
export const metadata: Metadata = { title: "Neues Passwort – FMGR", robots: { index: false, follow: false }, referrer: "no-referrer" };
export default async function Page({ params }: PageProps<"/passwort/[token]">) { const { token } = await params; return <><div className="intern-kopf"><div className="w" /></div><div className="w intern"><div className="konto stapel"><h1>Neues Passwort festlegen</h1><p className="leise">Danach melden wir Sie auf allen Geräten ab.</p><PasswortForm action={passwortNeu.bind(null, token)} /><p><Link href="/passwort/">Neuen Link anfordern</Link></p></div></div></>; }
