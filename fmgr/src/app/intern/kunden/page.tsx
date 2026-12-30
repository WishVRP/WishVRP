import Link from "next/link";
import { newCustomer } from "../actions";
import { Block, F, Notice } from "@/components/intern/ui";
import { brancheName } from "@/config/branchen";
import { q } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
export default async function Page({ searchParams }: PageProps<"/intern/kunden">) {
  await requireAdmin();
  const sp = await searchParams, s = typeof sp.suche === "string" ? sp.suche.slice(0, 100) : "", alle = sp.archiv === "1";
  const r = await q<{ id: string; number: string; company: string; contact_name: string; email: string; industry: string | null; projekte: number; support: boolean; archiv: boolean }>(`select c.id,c.number,c.company,c.contact_name,c.email,c.industry,(select count(*)::int from projects where customer_id=c.id) projekte,exists(select 1 from support_contracts where customer_id=c.id and status='aktiv' and current_date between starts_on and ends_on) support,(archived_at is not null) archiv from customers c where ($2 or archived_at is null) and ($1='' or position(lower($1) in lower(concat_ws(' ',c.number,c.company,c.contact_name,c.email)))>0) order by c.created_at desc limit 300`, [s, alle]);
  return <><h1>Kunden</h1><Notice sp={sp} />
    <form className="inline" style={{ marginTop: "1.5rem" }}><F l="Suche nach Nummer, Firma, Name oder E-Mail" n="suche" v={s} /><label><input type="checkbox" name="archiv" value="1" defaultChecked={alle} /> Archivierte zeigen</label><button className="knopf zweit">Suchen</button></form>
    <div className="tab-rahmen" tabIndex={0} role="region" aria-label="Kunden" style={{ marginTop: "1.5rem" }}><table className="tab"><thead><tr><th>Nummer</th><th>Firma</th><th>Ansprechpartner</th><th>Branche</th><th>Projekte</th><th>Support</th></tr></thead><tbody>{r.map((c) => <tr key={c.id}><td><Link href={`/intern/kunden/${c.id}/`}>{c.number}</Link></td><td>{c.company}{c.archiv && <> <span className="marke-s">Archiviert</span></>}</td><td>{c.contact_name}<br /><span className="leise klein">{c.email}</span></td><td>{(c.industry && brancheName(c.industry)) ?? c.industry ?? "–"}</td><td>{c.projekte}</td><td>{c.support ? <span className="marke-s gut">Aktiv</span> : "–"}</td></tr>)}</tbody></table>{!r.length && <p className="leise">{s ? "Kein Treffer." : "Ein Kunde entsteht mit der ersten Anfrage."}</p>}</div>
    <div style={{ marginTop: "2.5rem", maxWidth: "36rem" }}><Block t="Kunden von Hand anlegen"><form action={newCustomer}><F l="Firma" n="company" req /><F l="Ansprechpartner" n="contact_name" req /><F l="E-Mail" n="email" type="email" req /><button className="knopf zweit">Anlegen</button></form></Block></div></>;
}
