import Link from "next/link";
import { toggleTask } from "./actions";
import { Block, day, label } from "@/components/intern/ui";
import { euro, promo } from "@/config/offers";
import { calculate, hm } from "@/lib/calc";
import { one, q } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

export default async function Page() {
  await requireAdmin();
  const [k, inq, follow, cap, book, promoUsed, time, funnel] = await Promise.all([
    one<{ neu: number; offen: number; projekte: number; freigaben: number }>("select (select count(*)::int from inquiries where status='neu') neu, (select count(*)::int from offers where status='gesendet' and valid_until>=current_date) offen, (select count(*)::int from projects where phase<>'abgeschlossen') projekte, (select count(*)::int from approvals where status='offen') freigaben"),
    q<{ id: string; ref: string; company: string; status: string; created_at: Date }>("select id,ref,company,status,created_at from inquiries order by created_at desc limit 6"),
    q<{ id: string; title: string; due: string; inquiry_id: string | null; project_id: string | null; late: boolean }>("select id::text,title,due::text,inquiry_id,project_id,(due<current_date) late from tasks where kind='wiedervorlage' and done_at is null order by due nulls last limit 8"),
    one<{ value: { stundenProWoche: number; zielstundensatz: number } }>("select value from settings where key='kapazitaet'"),
    q<{ price_cents: number; done: number }>("select o.price_cents, coalesce((select sum(minutes) from time_entries t where t.project_id=p.id),0)::int done from projects p join offers o on o.id=p.offer_id where p.phase not in ('abgeschlossen','nachbericht') and o.status='angenommen'"),
    one<{ n: number }>("select count(*)::int n from promo_redemptions where promo_key=$1", [promo.key]),
    one<{ m: number }>("select coalesce(sum(minutes),0)::int m from time_entries where worked_on >= date_trunc('week', current_date)"),
    q<{ step: string; hits: number }>("select step, sum(hits)::int hits from funnel_daily where day > current_date-28 group by step"),
  ]);
  const c = cap!.value;
  const open = book.reduce((a, b) => a + Math.max(0, calculate({ revenueCents: b.price_cents, directCents: 0, hourlyCents: c.zielstundensatz * 100, pages: 0, minutesPerPage: 0, meetings: 0, corrections: 0, reporting: 0 }).availableMinutes - b.done), 0);
  const f = Object.fromEntries(funnel.map((x) => [x.step, x.hits]));
  const rate = (a?: number, b?: number) => (a !== undefined && b ? `${((a / b) * 100).toLocaleString("de-DE", { maximumFractionDigits: 1 })} %` : "keine Daten");
  return (
    <>
      <h1>Übersicht</h1>
      <div className="kacheln"><div><b>{k!.neu}</b>neue Anfragen</div><div><b>{k!.offen}</b>offene Angebote</div><div><b>{k!.projekte}</b>laufende Projekte</div><div><b>{k!.freigaben}</b>offene Freigaben</div></div>
      <div className="gitter">
        <div>
          <Block t="Neueste Anfragen">{inq.length ? <ul className="punkte">{inq.map((i) => <li key={i.id}><Link href={`/intern/anfragen/${i.id}/`}>{i.company} · {i.ref}</Link><span><span className="marke-s">{label(i.status)}</span> {day(i.created_at)}</span></li>)}</ul> : <p className="leise">Noch keine Anfragen.</p>}</Block>
          <Block t="Wiedervorlagen">{follow.length ? <ul className="punkte">{follow.map((t) => <li key={t.id}><span>{t.title}<br /><span className={t.late ? "feld-fehler" : "leise klein"}>{t.late ? "überfällig seit" : "fällig"} {day(t.due)}</span> <Link className="klein" href={t.inquiry_id ? `/intern/anfragen/${t.inquiry_id}/` : `/intern/projekte/${t.project_id}/`}>öffnen</Link></span><form action={toggleTask}><input type="hidden" name="task" value={t.id} /><button className="knopf zweit">Erledigt</button></form></li>)}</ul> : <p className="leise">Nichts fällig.</p>}</Block>
        </div>
        <div>
          <Block t="Kapazität"><table className="tab"><tbody><tr><th scope="row">Verfügbar je Woche</th><td className="z">{c.stundenProWoche} Std.</td></tr><tr><th scope="row">Diese Woche erfasst</th><td className="z">{hm(time!.m)}</td></tr><tr><th scope="row">Noch gebuchte Zeit in Projekten</th><td className="z">{hm(open)}</td></tr><tr><th scope="row">Reicht rechnerisch für</th><td className="z">{(open / 60 / c.stundenProWoche).toLocaleString("de-DE", { maximumFractionDigits: 1 })} Wochen</td></tr></tbody></table><p className="leise klein">Gebuchte Zeit: Preis geteilt durch Zielstundensatz ({euro(c.zielstundensatz * 100)}), abzüglich erfasster Zeit.</p></Block>
          <Block t="Einführungsaktion"><p>{promo.active ? <><b>{promoUsed!.n} von {promo.maxCustomers}</b> Plätzen durch angenommene Aufträge belegt</> : "Nicht aktiv. Alle Angebote laufen zum regulären Preis."}</p></Block>
          <Block t="Anfrageweg, letzte 28 Tage">{funnel.length ? <table className="tab"><tbody><tr><th scope="row">Abschlussquote der Prüfungen</th><td className="z">{rate(f.check_fertig, f.check_start)}</td></tr><tr><th scope="row">Anfragen je fertige Prüfung</th><td className="z">{rate(f.anfrage, f.check_fertig)}</td></tr><tr><th scope="row">Annahmen je Anfrage</th><td className="z">{rate(f.angebot_angenommen, f.anfrage)}</td></tr></tbody></table> : <p className="leise">Keine Daten. Die anonyme Zählung ist ausgeschaltet oder neu.</p>}</Block>
        </div>
      </div>
    </>
  );
}
