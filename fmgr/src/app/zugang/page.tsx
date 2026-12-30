import Link from "next/link";
import type { Metadata } from "next";
import { AdresseForm } from "@/components/intern/adresse-form";
import { zugangEinrichten } from "../passwort/actions";
export const metadata: Metadata = { title: "Zugang einrichten – FMGR", robots: { index: false, follow: false }, referrer: "no-referrer" };
export const dynamic = "force-dynamic";
export default function Page() { return <><div className="intern-kopf"><div className="w" /></div><div className="w intern"><div className="konto stapel"><h1>Zugang einrichten</h1><p>Sie haben ein Angebot von uns angenommen? Dann registrieren Sie sich mit der E-Mail-Adresse aus Ihrem Auftrag.</p><AdresseForm action={zugangEinrichten} knopf="Persönlichen Link anfordern" fertig="Gehört die Adresse zu einem laufenden oder abgeschlossenen Auftrag, ist Ihr persönlicher Link jetzt unterwegs. Damit legen Sie Ihr Passwort fest." /><p className="leise klein">Noch kein Auftrag? <Link href="/projektanfrage/">Hier anfragen</Link>. Ein Konto brauchen Sie dafür nicht.</p><p><Link href="/anmelden/">Zur Anmeldung</Link></p></div></div></>; }
