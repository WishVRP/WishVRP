import Link from "next/link";
import { toggleTask } from "./actions";
import { Block, day, H, label } from "@/components/intern/ui";
import { euro } from "@/config/katalog";
import { uebersicht } from "@/lib/auswertung";
import { q } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { site } from "@/config/site";

export default async function Page() {
  await requireAdmin();
  const [k, inq, follow, freigaben, funnel] = await Promise.all([
    uebersicht(),
    q<{ id: string; ref: string; company: string; status: string; created_at: Date }>("select id,ref,company,status,created_at from inquiries order by created_at desc limit 6"),
    q<{ id: string; title: string; due: string; inquiry_id: string | null; project_id: string | null; late: boolean }>("select id::text,title,due::text,inquiry_id,project_id,(due<current_date) late from tasks where kind='wiedervorlage' and done_at is null order by due nulls last limit 8"),
    q<{ id: string; title: string; subject: string; status: string }>("select p.id,p.title,a.subject,a.status from approvals a join projects p on p.id=a.project_id where a.status in ('offen','korrektur') and p.status not in ('abgeschlossen','archiviert') order by a.created_at desc limit 8"),
    q<{ step: string; hits: number }>("select step, sum(hits)::int hits from funnel_daily where day > current_date-28 group by step"),
  ]);
  const f = Object.fromEntries(funnel.map((x) => [x.step, x.hits]));
  const rate = (a?: number, b?: number) => (b ? `${(((a ?? 0) / b) * 100).toLocaleString("de-DE", { maximumFractionDigits: 1 })} %` : "keine Daten");
  const K = ({ n, t, h }: { n: number | string; t: string; h: string }) => <Link href={h}><b>{n}</b>{t}</Link>;
  return (
    <>
      <h1>Übersicht</h1>
      <div className="kacheln karten">
        <K n={k.neu} t="Neue Anfragen" h="/intern/anfragen/" /><K n={k.offen} t="Offene Angebote" h="/intern/projekte/?status=angebot_versendet" /><K n={k.bestaetigt} t="Bestätigte Projekte" h="/intern/projekte/?status=angenommen" /><K n={k.arbeit} t="Projekte in Bearbeitung" h="/intern/projekte/?status=in_bearbeitung" /><K n={k.fertig} t="Abgeschlossene Projekte" h="/intern/projekte/?status=abgeschlossen" /><K n={k.support} t="Aktive Supportkunden" h="/intern/support/" /><K n={k.anfragen_support} t="Offene Supportanfragen" h="/intern/support/" /><K n={k.nachrichten} t="Ungelesene Nachrichten" h="/intern/projekte/" />
      </div>
      <div className="gitter">
        <div>
          <Block t="Neueste Anfragen">{inq.length ? <ul className="punkte">{inq.map((i) => <li key={i.id}><Link href={`/intern/anfragen/${i.id}/`}>{i.company} · {i.ref}</Link><span><span className="marke-s">{label(i.status)}</span> {day(i.created_at)}</span></li>)}</ul> : <p className="leise">Noch keine Anfragen.</p>}</Block>
          <Block t="Wiedervorlagen">{follow.length ? <ul className="punkte">{follow.map((t) => <li key={t.id}><span>{t.title}<br /><span className={t.late ? "feld-fehler" : "leise klein"}>{t.late ? "überfällig seit" : "fällig"} {day(t.due)}</span> <Link className="klein" href={t.inquiry_id ? `/intern/anfragen/${t.inquiry_id}/` : `/intern/projekte/${t.project_id}/`}>öffnen</Link></span><form action={toggleTask}><H n="task" v={t.id} /><button className="knopf zweit">Erledigt</button></form></li>)}</ul> : <p className="leise">Nichts fällig.</p>}</Block>
          <Block t="Freigaben und Korrekturwünsche">{freigaben.length ? <ul className="punkte">{freigaben.map((a, i) => <li key={i}><Link href={`/intern/projekte/${a.id}/`}>{a.title}: {a.subject}</Link><span className={`marke-s${a.status === "korrektur" ? " achtung" : ""}`}>{label(a.status)}</span></li>)}</ul> : <p className="leise">Nichts offen.</p>}</Block>
        </div>
        <div>
          <Block t="Geld, klar getrennt"><table className="tab"><tbody><tr><th scope="row">Angebotsvolumen<br /><span className="leise klein">versendet und noch gültig</span></th><td className="z">{euro(k.volumen)}</td></tr><tr><th scope="row">Bestätigte Aufträge<br /><span className="leise klein">angenommene Angebote insgesamt</span></th><td className="z">{euro(k.auftragswert)}</td></tr><tr><th scope="row">Tatsächliche Umsätze<br /><span className="leise klein">eingegangene Zahlungen</span></th><td className="z"><strong>{euro(k.eingang)}</strong></td></tr></tbody></table><p style={{ marginTop: ".8rem" }}><Link href="/intern/auswertung/">Monate und Jahre vergleichen</Link></p></Block>
          <Block t="Letzte 28 Tage"><table className="tab"><tbody><tr><th scope="row">Website-Analysen</th><td className="z">{site.features.funnel ? (f.check_fertig ?? 0) : "nicht gezählt"}</td></tr><tr><th scope="row">Anfragen</th><td className="z">{k.anfragen28}</td></tr><tr><th scope="row">Anfragequote (Anfragen je Analyse)</th><td className="z">{site.features.funnel ? rate(k.anfragen28, f.check_fertig) : "nicht gezählt"}</td></tr><tr><th scope="row">Versendete Angebote</th><td className="z">{k.angebote28}</td></tr><tr><th scope="row">Angenommene Angebote</th><td className="z">{k.angenommen28}</td></tr></tbody></table>{!site.features.funnel && <p className="leise klein">Die anonyme Zählung ist ausgeschaltet (MEASURE_FUNNEL).</p>}</Block>
        </div>
      </div>
    </>
  );
}
