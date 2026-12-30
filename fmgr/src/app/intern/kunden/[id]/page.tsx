import Link from "next/link";
import { notFound } from "next/navigation";
import { archiveCustomer, saveCustomer } from "../../actions";
import { Block, day, F, H, label, Notice } from "@/components/intern/ui";
import { branchen } from "@/config/branchen";
import { euro } from "@/config/katalog";
import { offerPriceText, type OfferRow } from "@/lib/business";
import { isUuid, one, q } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { vertraege } from "@/lib/support";
type Kunde = { id: string; number: string; company: string; contact_name: string; email: string; phone: string | null; website: string | null; address: string; industry: string | null; notes: string; archived_at: Date | null; created_at: Date };
export default async function Page({ params, searchParams }: PageProps<"/intern/kunden/[id]">) {
  await requireAdmin();
  const { id } = await params, c = isUuid(id) ? await one<Kunde>("select * from customers where id=$1", [id]) : undefined;
  if (!c) notFound();
  const [p, o, s, verlauf] = await Promise.all([
    q<{ id: string; number: string; title: string; status: string }>("select id,number,title,status from projects where customer_id=$1 order by created_at desc", [id]),
    q<OfferRow>("select *,valid_until::text valid_until from offers where customer_id=$1 order by created_at desc", [id]),
    vertraege("where s.customer_id=$1", [id]),
    q<{ am: Date; art: string; wer: string; text: string }>(`select created_at am,'mail' art,'FMGR' wer,subject text from mail_outbox where lower(recipient)=lower($2)
      union all select e.created_at,e.kind,e.author,e.note from contact_events e join inquiries i on i.id=e.inquiry_id where i.customer_id=$1
      union all select m.created_at,m.kind,m.author,m.body from messages m join projects p on p.id=m.project_id where p.customer_id=$1
      union all select created_at,'status','System','Anfrage '||ref||' eingegangen' from inquiries where customer_id=$1
      union all select created_at,'nachricht',contact_name,ref||': '||subject from support_requests where customer_id=$1 or lower(email)=lower($2) order by 1 desc limit 80`, [id, c.email]),
  ]);
  return <><p><Link href="/intern/kunden/">Alle Kunden</Link></p><h1>{c.company}</h1><p className="leise">{c.number} · Kunde seit {day(c.created_at)}{c.archived_at && " · archiviert"}</p><Notice sp={await searchParams} />
    <div className="gitter"><div>
      <Block t="Projekte">{p.length ? <ul className="punkte">{p.map((x) => <li key={x.id}><Link href={`/intern/projekte/${x.id}/`}>{x.number} · {x.title}</Link><span className="marke-s">{label(x.status)}</span></li>)}</ul> : <p className="leise">Keine Projekte.</p>}</Block>
      <Block t="Angebote">{o.length ? <ul className="punkte">{o.map((x) => <li key={x.id}><span>{x.inquiry_id ? <Link href={`/intern/anfragen/${x.inquiry_id}/`}>{x.number}</Link> : x.number} · {offerPriceText(x)}</span><span className="marke-s">{label(x.status)}</span></li>)}</ul> : <p className="leise">Keine Angebote.</p>}</Block>
      <Block t="Support">{s.length ? <ul className="punkte">{s.map((x) => <li key={x.id}><span>{x.number} · {day(x.starts_on)} bis {day(x.ends_on)} · {euro(x.month_cents, true)} monatlich</span><span className={`marke-s${x.status === "aktiv" ? " gut" : ""}`}>{label(x.status)}</span></li>)}</ul> : <p className="leise">Kein Support gebucht.</p>}</Block>
      <Block t="Kommunikation">{verlauf.length ? <ul className="punkte">{verlauf.map((v, n) => <li key={n}><div><span className="leise klein">{day(v.am)} · {label(v.art)} · {v.wer}</span><div className="klartext">{v.text}</div></div></li>)}</ul> : <p className="leise">Noch keine Einträge.</p>}</Block>
    </div><div>
      <Block t="Kundendaten"><form action={saveCustomer}><H v={id} /><F l="Firma" n="company" v={c.company} req /><F l="Ansprechpartner" n="contact_name" v={c.contact_name} req /><p className="klein">E-Mail: <a href={`mailto:${c.email}`}>{c.email}</a></p><F l="Telefon" n="phone" v={c.phone ?? ""} /><F l="Website" n="website" v={c.website ?? ""} /><F l="Adresse" n="address" area v={c.address} /><F l="Branche" n="industry" v={c.industry ?? ""} list={[["", "Nicht angegeben"], ...branchen.map((b): [string, string] => [b.slug, b.name]), ["andere", "Andere"]]} /><F l="Interne Notizen" n="notes" area v={c.notes} /><button className="knopf">Speichern</button></form></Block>
      <Block t="Archiv"><form action={archiveCustomer}><H v={id} /><button className="knopf zweit">{c.archived_at ? "Aus dem Archiv holen" : "Kunden archivieren"}</button></form></Block>
    </div></div></>;
}
