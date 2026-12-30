import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { bestaetigen, widerrufen, zustimmung } from "@/lib/einwilligung";
export const metadata: Metadata = { title: "Einwilligung – FMGR", robots: { index: false, follow: false }, referrer: "no-referrer" };
export const dynamic = "force-dynamic";
export default async function Page({ params }: PageProps<"/einwilligung/[token]">) {
  const { token } = await params, z = await zustimmung(token);
  if (!z) notFound();
  async function act(f: FormData) { "use server"; if (f.get("wahl") === "ja") await bestaetigen(token); else await widerrufen(token); redirect(`/einwilligung/${token}/`); }
  return <section className="seitenkopf dunkel"><div className="w stapel">
    <h1 style={{ fontSize: "clamp(2rem,1.2rem + 3vw,3.4rem)" }}>{z.revoked_at ? "Einwilligung widerrufen" : z.confirmed_at ? "Einwilligung ist aktiv" : "Einwilligung bestätigen"}</h1>
    <p className="vor">{z.revoked_at ? "Sie erhalten keine Hinweise von uns per E-Mail." : `„${z.wording}“`}</p>
    <p className="leise">Adresse: {z.email}</p>
    {!z.revoked_at && <form action={act} className="reihe">{!z.confirmed_at && <button className="knopf" name="wahl" value="ja">Ja, bestätigen</button>}<button className="knopf zweit" name="wahl" value="nein">{z.confirmed_at ? "Widerrufen" : "Nein, danke"}</button></form>}
  </div></section>;
}
