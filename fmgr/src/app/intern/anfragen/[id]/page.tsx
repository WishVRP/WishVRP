import Link from "next/link";
import { notFound } from "next/navigation";
import { addNote, addTask, newOffer, offerAction, setInquiryStatus, toggleTask } from "../../actions";
import { Calculator } from "@/components/intern/calculator";
import { Block, day, F, H, label, Notice } from "@/components/intern/ui";
import { angebotName, euro, leistungKeys, supportPreis, type LeistungKey } from "@/config/katalog";
import { offerLink, offerPriceText, type OfferRow } from "@/lib/business";
import { isUuid, one, q } from "@/lib/db";
import { inhalt, katalogFrisch, type Zusatz } from "@/lib/inhalte";
import { beschreibe, planSchema, type Rechnung } from "@/lib/planung";
import { requireAdmin } from "@/lib/session";

type Inq = { id: string; ref: string; company: string; contact_name: string; email: string; phone: string | null; offer_key: string; status: string; data: Record<string, string | undefined>; findings: string[] | null; plan: (Record<string, unknown> & { rechnung?: Rechnung }) | null; customer_id: string | null; project_id: string | null; created_at: Date };
export default async function Page({ params, searchParams }: PageProps<"/intern/anfragen/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const i = isUuid(id) ? await one<Inq>("select i.*,(select id from projects p where p.inquiry_id=i.id order by created_at limit 1) project_id from inquiries i where id=$1", [id]) : undefined;
  if (!i) notFound();
  const [k, ev, of, ta, cap] = await Promise.all([
    katalogFrisch(),
    q<{ id: string; kind: string; note: string; author: string; created_at: Date }>("select * from contact_events where inquiry_id=$1 order by created_at desc", [id]),
    q<OfferRow>("select o.*, o.valid_until::text valid_until, (o.valid_until<current_date) expired from offers o where o.inquiry_id=$1 order by o.created_at desc", [id]),
    q<{ id: string; title: string; due: string | null; done_at: Date | null }>("select id::text,title,due::text,done_at from tasks where inquiry_id=$1 order by done_at nulls first, due", [id]),
    one<{ value: { zielstundensatz: number } }>("select value from settings where key='kapazitaet'"),
  ]);
  const zusatz = (await inhalt<Zusatz[]>("zusatz")) ?? [];
  const def = k.leistungen[i.offer_key as LeistungKey] as (typeof k.leistungen)[LeistungKey] | undefined, plan = i.plan ? planSchema.safeParse(i.plan) : null, r = i.plan?.rechnung;
  const names: Record<string, string> = { domain: "Website", system: "System", pages: "Seiten", languages: "Sprachen", locations: "Standorte", service: "Hauptleistung", goal: "Ziel", preis: "Preis laut Katalog", analyse: "Analyse-ID", analysiert: "Website geprüft am", art: "Art der Anfrage" };
  return (
    <>
      <p><Link href="/intern/anfragen/">Alle Anfragen</Link></p>
      <h1>{i.company}</h1><p className="leise">{i.ref} · {day(i.created_at)} · {i.offer_key === "unsicher" ? "Beratung gewünscht" : angebotName(k, i.offer_key)}</p>
      <p className="reihe">{i.customer_id && <Link href={`/intern/kunden/${i.customer_id}/`}>Kunde öffnen</Link>}{i.project_id && <Link href={`/intern/projekte/${i.project_id}/`}>Projekt öffnen</Link>}</p>
      <Notice sp={await searchParams} />
      <div className="gitter">
        <div>
          <Block t="Angaben"><table className="tab"><tbody><tr><th scope="row">Kontakt</th><td>{i.contact_name}<br /><a href={`mailto:${i.email}`}>{i.email}</a>{i.phone && <><br />{i.phone}</>}</td></tr>{Object.entries(names).filter(([x]) => i.data[x]).map(([x, l]) => <tr key={x}><th scope="row">{l}</th><td>{x === "analysiert" ? new Date(i.data[x]!).toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Berlin" }) : i.data[x]}</td></tr>)}{plan?.success && beschreibe(plan.data).map(([a, b]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td></tr>)}{r && <tr><th scope="row">Berechnet beim Absenden</th><td>{r.name}: {r.einmalCents === null ? "individuell" : euro(r.einmalCents)}{r.support && <><br />Support {r.support.monate} × {euro(r.support.monatCents, true)} = {euro(r.support.gesamtCents, true)}</>}{r.individuell.length > 0 && <><br />Einzeln zu kalkulieren: {r.individuell.join(", ")}</>}</td></tr>}{i.findings && <tr><th scope="row">Aus dem Website-Check</th><td>{i.findings.map((x) => <div key={x}>{x}</div>)}</td></tr>}</tbody></table></Block>
          <Block t="Angebote">
            {of.map((o) => <div key={o.id} style={{ padding: "1rem 0", borderBottom: "1px solid var(--linie)" }}>
              <p><strong>{o.number}</strong> <span className={`marke-s${o.status === "angenommen" ? " gut" : ""}`}>{label(o.status)}</span> {offerPriceText(o)} <span className="leise">({label(o.price_kind)}, gültig bis {day(o.valid_until)})</span></p>
              {o.items.length > 1 && <ul className="klein">{o.items.map((x, n) => <li key={n}>{x.titel}: {euro(x.cents, true)}</li>)}{o.discount_cents > 0 && <li>Rabatt ({o.discount_reason}): −{euro(o.discount_cents, true)}</li>}</ul>}
              <div className="reihe" style={{ marginTop: ".6rem" }}>
                <a href={`/intern/angebot-pdf/${o.id}/`}>PDF</a>
                {o.status === "entwurf" && <Act o={o.id} i={id} w="senden" t="Prüfung abgeschlossen, senden" />}
                {o.status === "gesendet" && <><a href={offerLink(o.id)}>Kundenansicht</a><Act o={o.id} i={id} w="annehmen" t="Schriftliche Annahme eintragen" /></>}
                {["entwurf", "gesendet", "angenommen"].includes(o.status) && <Act o={o.id} i={id} w="stornieren" t="Stornieren" zweit />}
                {o.project_id && <Link href={`/intern/projekte/${o.project_id}/`}>Zum Projekt</Link>}
              </div></div>)}
            <details style={{ marginTop: "1.2rem" }} open={!of.length}><summary><strong>Neues Angebot anlegen</strong></summary>
              <form action={newOffer} style={{ marginTop: "1rem" }}><H v={id} />
                <F l="Leistung" n="leistung" v={def?.key ?? "individuell"} list={[...leistungKeys.map((x): [string, string] => [x, `${k.leistungen[x].name} (${euro(k.leistungen[x].cents)})`]), ["individuell", k.individuell.name]]} />
                <F l="Abweichender Preis in Euro (leer = Festpreis)" n="price" />
                <datalist id="zusatz">{zusatz.map((z) => <option key={z.titel} value={z.titel}>{euro(z.cents, true)}</option>)}</datalist>{[1, 2, 3].map((n) => <div key={n} className="paar"><label className="feld"><span className="label">Zusatzposition {n}</span><input className="eingabe" name={`titel${n}`} list="zusatz" /></label><F l="Preis in Euro" n={`preis${n}`} /></div>)}
                <div className="paar"><F l="Grund für einen Rabatt" n="grund" /><F l="Rabatt in Euro" n="rabatt" /></div>
                <F l="Optionaler Support nach Übergabe" n="support" v={r?.support?.monate ?? 0} list={[["0", "kein Support"], ...Array.from({ length: k.support.maxMonate }, (_, m): [string, string] => { const p = supportPreis(k.support, m + 1); return [String(m + 1), `${m + 1} ${m ? "Monate" : "Monat"}, zusammen ${euro(p.gesamtCents, true)}`]; })]} />
                <F l="Gültig für Tage" n="tage" type="number" v={21} />
                <button className="knopf">Angebotsentwurf anlegen</button></form></details>
          </Block>
          {def && <Block t="Kalkulation vor dem Angebot"><Calculator revenue={def.cents / 100} rate={cap!.value.zielstundensatz} kind={def.key} /></Block>}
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
