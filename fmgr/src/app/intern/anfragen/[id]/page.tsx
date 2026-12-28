import Link from "next/link";
import { notFound } from "next/navigation";
import { addNote, addTask, newOffer, offerAction, setInquiryStatus, toggleTask } from "../../actions";
import { Calculator } from "@/components/intern/calculator";
import { Block, day, F, H, label, Notice } from "@/components/intern/ui";
import { offers, priceLabel, promoApplies, type OfferKey } from "@/config/offers";
import { offerLink, offerPriceText, type OfferRow } from "@/lib/business";
import { isUuid, one, q } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

type Inq = { id: string; ref: string; company: string; contact_name: string; email: string; phone: string | null; offer_key: OfferKey; status: string; data: Record<string, string | undefined>; findings: string[] | null; created_at: Date };
export default async function Page({ params, searchParams }: PageProps<"/intern/anfragen/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const i = isUuid(id) ? await one<Inq>("select * from inquiries where id=$1", [id]) : undefined;
  if (!i) notFound();
  const [ev, of, ta, cap] = await Promise.all([
    q<{ id: string; kind: string; note: string; author: string; created_at: Date }>("select * from contact_events where inquiry_id=$1 order by created_at desc", [id]),
    q<OfferRow & { project_id: string | null }>("select o.*, o.valid_until::text valid_until, (o.valid_until<current_date) expired, p.id project_id from offers o left join projects p on p.offer_id=o.id where o.inquiry_id=$1 order by o.created_at desc", [id]),
    q<{ id: string; title: string; due: string | null; done_at: Date | null }>("select id::text,title,due::text,done_at from tasks where inquiry_id=$1 order by done_at nulls first, due", [id]),
    one<{ value: { zielstundensatz: number } }>("select value from settings where key='kapazitaet'"),
  ]);
  const def = offers[i.offer_key];
  const names: Record<string, string> = { domain: "Website", system: "System", pages: "Seiten", languages: "Sprachen", locations: "Standorte", service: "Hauptleistung", goal: "Ziel" };
  return (
    <>
      <p><Link href="/intern/anfragen/">Alle Anfragen</Link></p>
      <h1>{i.company}</h1><p className="leise">{i.ref} · {day(i.created_at)} · {def.name}</p>
      <Notice sp={await searchParams} />
      <div className="gitter">
        <div>
          <Block t="Angaben"><table className="tab"><tbody><tr><th scope="row">Kontakt</th><td>{i.contact_name}<br /><a href={`mailto:${i.email}`}>{i.email}</a>{i.phone && <><br />{i.phone}</>}</td></tr>{Object.entries(names).filter(([k]) => i.data[k]).map(([k, l]) => <tr key={k}><th scope="row">{l}</th><td>{i.data[k]}</td></tr>)}{i.findings && <tr><th scope="row">Aus dem SEO-Check</th><td>{i.findings.map((x) => <div key={x}>{x}</div>)}</td></tr>}</tbody></table></Block>
          <Block t="Kalkulation vor dem Angebot"><Calculator revenue={def.regularCents / 100} rate={cap!.value.zielstundensatz} kind={i.offer_key} /></Block>
          <Block t="Angebote">
            {of.map((o) => <div key={o.id} style={{ padding: "1rem 0", borderBottom: "1px solid var(--linie)" }}>
              <p><strong>{o.number}</strong> <span className={`marke-s${o.status === "angenommen" ? " gut" : ""}`}>{label(o.status)}</span> {offerPriceText(o)} <span className="leise">({label(o.price_kind)}, gültig bis {day(o.valid_until)})</span></p>
              <div className="reihe" style={{ marginTop: ".6rem" }}>
                {o.status === "entwurf" && <Act o={o.id} i={id} w="senden" t="Prüfung abgeschlossen, senden" />}
                {o.status === "gesendet" && <><a href={offerLink(o.id)}>Kundenansicht</a><Act o={o.id} i={id} w="annehmen" t="Schriftliche Annahme eintragen" /></>}
                {["entwurf", "gesendet", "angenommen"].includes(o.status) && <Act o={o.id} i={id} w="stornieren" t="Stornieren" zweit />}
                {o.project_id && <Link href={`/intern/projekte/${o.project_id}/`}>Zum Projekt</Link>}
              </div></div>)}
            <form action={newOffer} style={{ marginTop: "1.2rem" }}><H v={id} /><F l={`Individueller Preis in Euro (leer = ${priceLabel(def)})`} n="price" />{promoApplies(i.offer_key) && <label><input type="checkbox" name="promo" /> Einführungspreis anwenden, wenn ein Platz frei ist</label>}<button className="knopf">Angebotsentwurf anlegen</button></form>
          </Block>
        </div>
        <div>
          <Block t="Status"><form action={setInquiryStatus} className="inline"><H v={id} /><F l="Bearbeitungsstand" n="status" v={i.status} list={[["neu", "Neu"], ["in_pruefung", "In Prüfung"], ["abgelehnt", "Abgelehnt"], ["erledigt", "Erledigt"], ...(["angebot", "angenommen"].includes(i.status) ? ([[i.status, label(i.status)]] as [string, string][]) : [])]} /><button className="knopf zweit">Speichern</button></form></Block>
          <Block t="Kontaktverlauf"><form action={addNote}><H v={id} /><F l="Art" n="kind" list={[["notiz", "Notiz"], ["telefonat", "Telefonat"], ["mail", "E-Mail"]]} /><F l="Eintrag" n="note" area req /><button className="knopf zweit">Eintragen</button></form><ul className="punkte" style={{ marginTop: "1rem" }}>{ev.map((e) => <li key={e.id}><div><span className="leise klein">{day(e.created_at)} · {label(e.kind)} · {e.author}</span><div className="klartext">{e.note}</div></div></li>)}</ul></Block>
          <Block t="Wiedervorlage"><form action={addTask}><H v={id} n="inquiry" /><H v="wiedervorlage" n="kind" /><F l="Was ist zu tun?" n="title" req /><F l="Am" n="due" type="date" req /><button className="knopf zweit">Anlegen</button></form><ul className="punkte" style={{ marginTop: "1rem" }}>{ta.map((t) => <li key={t.id}><span className={t.done_at ? "fertig" : ""}>{t.title} · {day(t.due)}</span><form action={toggleTask}><H v={t.id} n="task" /><button className="knopf zweit">{t.done_at ? "Wieder öffnen" : "Erledigt"}</button></form></li>)}</ul></Block>
        </div>
      </div>
    </>
  );
}
const Act = ({ o, i, w, t, zweit }: { o: string; i: string; w: string; t: string; zweit?: boolean }) => <form action={offerAction}><H v={o} /><H v={i} n="inquiry" /><H v={w} n="what" /><button className={`knopf${zweit ? " zweit" : ""}`}>{t}</button></form>;
