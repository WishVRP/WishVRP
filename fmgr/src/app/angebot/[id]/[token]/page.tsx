import { notFound, redirect } from "next/navigation";
import { euro } from "@/config/katalog";
import { acceptOffer, BusinessError, getOffer, offerPriceText, offerTotal, rejectOffer, validOfferToken } from "@/lib/business";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Ihr Angebot – FMGR", robots: { index: false, follow: false }, referrer: "no-referrer" };
export const dynamic = "force-dynamic";

export default async function Page({ params, searchParams }: PageProps<"/angebot/[id]/[token]">) {
  const { id, token } = await params;
  if (!validOfferToken(id, token)) notFound();
  const o = await getOffer(id);
  if (!o || o.status === "entwurf") notFound();
  const fehler = (await searchParams).fehler;
  async function accept(f: FormData) {
    "use server";
    if (!validOfferToken(id, token)) notFound();
    if (f.get("ok") !== "ja") redirect(`/angebot/${id}/${token}/?fehler=bestaetigung`);
    try { await acceptOffer(id);
    } catch (e) { if (e instanceof BusinessError) redirect(`/angebot/${id}/${token}/?fehler=nicht-moeglich`); throw e; }
    redirect(`/angebot/${id}/${token}/`);
  }
  async function reject() {
    "use server";
    if (!validOfferToken(id, token)) notFound();
    try { await rejectOffer(id); } catch (e) { if (e instanceof BusinessError) redirect(`/angebot/${id}/${token}/?fehler=nicht-moeglich`); throw e; }
    redirect(`/angebot/${id}/${token}/`);
  }
  const datum = new Date(o.valid_until).toLocaleDateString("de-DE", { dateStyle: "long" });
  return (
    <>
      <section className="seitenkopf dunkel"><div className="w"><p className="leise">Angebot {o.number} für {o.company}</p><h1>{o.title}</h1><p className="vor">{offerPriceText(o)}</p></div></section>
      <section className="sek hell"><div className="w zweiteilig breit-links">
        <div className="stapel">
          {o.items.length > 0 && <><h2>Preis</h2><div className="tab-rahmen"><table className="tab"><tbody>{o.items.map((x, n) => <tr key={n}><th scope="row">{x.titel}</th><td className="z">{euro(x.cents, true)}</td></tr>)}{o.discount_cents > 0 && <tr><th scope="row">Rabatt: {o.discount_reason}</th><td className="z">−{euro(o.discount_cents, true)}</td></tr>}<tr><th scope="row"><strong>Einmaliger Preis</strong></th><td className="z"><strong>{euro(o.price_cents, true)}</strong></td></tr>{o.support_months && <><tr><th scope="row">Optionaler Support, {o.support_months} {o.support_months === 1 ? "Monat" : "Monate"} je {euro(o.support_month_cents!, true)}<br /><span className="leise klein">Beginnt nach der Übergabe, wird monatlich abgerechnet und endet von selbst.</span></th><td className="z">{euro(o.support_months * o.support_month_cents!, true)}</td></tr><tr><th scope="row"><strong>Gesamt über die Supportlaufzeit</strong></th><td className="z"><strong>{euro(offerTotal(o), true)}</strong></td></tr></>}</tbody></table></div></>}
          {(o.scope.limits.length > 0 || o.scope.includes.length > 0) && <h2>Umfang</h2>}
          <ul className="liste">{o.scope.limits.map((l) => <li key={l}>{l}</li>)}</ul>
          {o.scope.includes.map((g) => <div key={g.title}><h3 style={{ margin: "1.6rem 0 .6rem" }}>{g.title}</h3><ul className="liste">{g.items.map((x) => <li key={x}>{x}</li>)}</ul></div>)}
          <h3 style={{ marginTop: "2rem" }}>Nicht enthalten</h3><ul className="liste nein">{o.scope.excludes.map((x) => <li key={x}>{x}</li>)}</ul>
          {!!o.scope.kunde?.length && <><h3 style={{ marginTop: "2rem" }}>Das kommt von Ihnen</h3><ul className="liste">{o.scope.kunde.map((x) => <li key={x}>{x}</li>)}</ul></>}
          <p className="hinweis">Für Rankings, Klicks, KI-Erwähnungen oder Anfragen geben wir keine Zusage. Darüber entscheiden Suchsysteme und Menschen.</p>
        </div>
        <div className="haft stapel protokoll">
          {o.status === "angenommen" ? <><h2 style={{ fontSize: "1.6rem" }}>Angebot angenommen</h2><p>Sie erhalten eine persönliche Einladung zum Kundenbereich. Dort sehen Sie den Stand und laden Ihre Unterlagen hoch.</p></>
            : o.status === "abgelehnt" ? <><h2 style={{ fontSize: "1.6rem" }}>Angebot abgelehnt</h2><p>Danke für Ihre Rückmeldung. Sie müssen nichts weiter tun.</p></>
            : o.status !== "gesendet" || o.expired ? <><h2 style={{ fontSize: "1.6rem" }}>Nicht mehr verfügbar</h2><p>Dieses Angebot ist abgelaufen oder wurde zurückgezogen. Melden Sie sich gern für ein aktuelles.</p></>
            : <><form action={accept} className="stapel">
                <h2 style={{ fontSize: "1.6rem" }}>{offerPriceText(o)}</h2>
                <p className="leise klein">{o.tax_note}</p><p>Gültig bis {datum}. Bezahlt wird per Rechnung.</p>
                {fehler && <p className="feld-fehler" role="alert">{fehler === "bestaetigung" ? "Bitte bestätigen Sie Umfang und Preis." : "Die Annahme war nicht möglich. Bitte melden Sie sich bei uns."}</p>}
                <div className="wahl"><label><input type="checkbox" name="ok" value="ja" /><span>Ich handle für ein Unternehmen und bin mit Umfang und Preis einverstanden.</span></label></div>
                <button className="knopf" type="submit">Angebot verbindlich annehmen</button>
              </form><form action={reject} style={{ marginTop: "1rem" }}><button className="knopf zweit">Angebot ablehnen</button></form></>}
          <p><a className="pfeil-link" href={`/angebot/${id}/${token}/pdf/`}>Angebot als PDF speichern</a></p>
        </div>
      </div></section>
    </>
  );
}
