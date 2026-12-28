import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { BusinessError } from "@/lib/business";
import { findInvite, hasAccount, redeem } from "@/lib/invite";
import { currentUser } from "@/lib/session";
export const metadata: Metadata = { title: "Einladung – FMGR", robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function Page({ params, searchParams }: PageProps<"/einladung/[token]">) {
  const { token } = await params;
  const inv = await findInvite(token);
  const fehler = (await searchParams).fehler;
  const u = await currentUser();
  const exists = inv ? await hasAccount(inv.email) : false;
  async function create(f: FormData) {
    "use server";
    const i = await findInvite(token);
    if (!i || (await hasAccount(i.email))) redirect(`/einladung/${token}/`);
    const name = String(f.get("name") ?? "").trim().slice(0, 100), password = String(f.get("password") ?? "");
    if (name.length < 2 || password.length < 12 || password.length > 128) redirect(`/einladung/${token}/?fehler=eingabe`);
    await redeem(token, { name, password });
    await auth.api.signInEmail({ body: { email: i.email, password } });
    redirect(i.role === "admin" ? "/sicherheit/" : "/portal/");
  }
  async function join() {
    "use server";
    const me = await currentUser();
    if (!me) redirect("/anmelden/");
    try { await redeem(token, { userId: me.id, email: me.email }); } catch (e) { if (e instanceof BusinessError) redirect(`/einladung/${token}/?fehler=konto`); throw e; }
    redirect("/portal/");
  }
  return (
    <><div className="intern-kopf"><div className="w" /></div><div className="w intern"><div className="konto stapel">
      {!inv ? <><h1>Diese Einladung gilt nicht mehr</h1><p>Sie wurde schon genutzt oder ist älter als sieben Tage. Bitte fordern Sie eine neue an.</p><p><Link href="/anmelden/">Zur Anmeldung</Link></p></>
        : exists ? <><h1>Projekt hinzufügen</h1>{u ? <form action={join}><p>Angemeldet als {u.email}.</p>{fehler && <p className="feld-fehler" role="alert">Diese Einladung gehört zu einer anderen E-Mail-Adresse.</p>}<button className="knopf">Projekt meinem Konto zuordnen</button></form> : <p>Sie haben bereits ein Konto. <Link href="/anmelden/">Melden Sie sich an</Link> und öffnen Sie diesen Link danach erneut.</p>}</>
        : <><h1>Zugang einrichten</h1><p>Für {inv.email}</p><form action={create}>
            <div className="feld"><label htmlFor="i-n">Ihr Name</label><input id="i-n" name="name" className="eingabe" autoComplete="name" required minLength={2} maxLength={100} /></div>
            <div className="feld"><label htmlFor="i-p">Neues Passwort</label><input id="i-p" name="password" type="password" className="eingabe" autoComplete="new-password" required minLength={12} maxLength={128} /><p className="hilfe">Mindestens 12 Zeichen</p></div>
            {fehler && <p className="feld-fehler" role="alert">Bitte prüfen Sie Name und Passwortlänge.</p>}
            <button className="knopf">Zugang einrichten</button></form></>}
    </div></div></>
  );
}
