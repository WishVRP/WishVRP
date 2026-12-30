import Link from "next/link";
import type { Metadata } from "next";
import { AdresseForm } from "@/components/intern/adresse-form";
import { passwortVergessen } from "./actions";
export const metadata: Metadata = { title: "Passwort vergessen – FMGR", robots: { index: false, follow: false }, referrer: "no-referrer" };
export const dynamic = "force-dynamic";
export default function Page() { return <><div className="intern-kopf"><div className="w" /></div><div className="w intern"><div className="konto stapel"><h1>Passwort vergessen</h1><p className="leise">Wir senden Ihnen einen Link, mit dem Sie ein neues Passwort festlegen.</p><AdresseForm action={passwortVergessen} knopf="Link anfordern" fertig="Gibt es zu dieser Adresse ein Konto, ist der Link jetzt unterwegs. Er gilt eine Stunde. Sehen Sie auch im Spam-Ordner nach." /><p><Link href="/anmelden/">Zur Anmeldung</Link></p></div></div></>; }
