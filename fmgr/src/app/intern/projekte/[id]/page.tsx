import Link from "next/link";
import { notFound } from "next/navigation";
import { addApproval, addChange, addDocument, addReport, addTask, addTime, inviteCustomer, newInvoice, publishReport, setInvoice, toggleTask, updateProject } from "../../actions";
import { Changes, ReportCard } from "@/components/intern/project-parts";
import { Block, day, F, H, label, Notice, phases } from "@/components/intern/ui";
import { euro } from "@/config/offers";
import { invoiceGaps } from "@/lib/business";
import { calculate, hm } from "@/lib/calc";
import { isUuid, one, q } from "@/lib/db";
import { loadProject } from "@/lib/projects";
import { requireAdmin } from "@/lib/session";

export default async function Page({ params, searchParams }: PageProps<"/intern/projekte/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const d = isUuid(id) ? await loadProject(id, false) : null;
  if (!d) notFound();
  const [time, cap, inv, members] = await Promise.all([
    one<{ m: number }>("select coalesce(sum(minutes),0)::int m from time_entries where project_id=$1", [id]),
    one<{ value: { zielstundensatz: number } }>("select value from settings where key='kapazitaet'"),
    q<{ id: string; number: string; status: string; amount_cents: number; period: string }>("select id,number,status,amount_cents,period from invoices where offer_id=$1 order by created_at desc", [d.p.offer_id]),
    q<{ email: string }>('select u.email from project_members m join "user" u on u.id=m.user_id where m.project_id=$1', [id]),
  ]);
  const c = calculate({ revenueCents: d.p.price_cents ?? 0, directCents: 0, hourlyCents: cap!.value.zielstundensatz * 100, pages: 0, minutesPerPage: 0, meetings: time!.m, corrections: 0, reporting: 0 });
  const gaps = invoiceGaps();
  return (
    <>
      <p><Link href="/intern/projekte/">Alle Projekte</Link></p><h1>{d.p.title}</h1>
      {d.p.offer_status === "storniert" && <p className="meldung fehler">Das Angebot zu diesem Projekt wurde storniert.</p>}
      <Notice sp={await searchParams} />
      <div className="gitter">
        <div>
          <Block t="Aufgaben"><ul className="punkte">{d.tasks.map((t) => <li key={t.id}><span className={t.done_at ? "fertig" : ""}>{t.title}{t.due && ` · ${day(t.due)}`}{!t.visible && <span className="leise klein"> (nur intern)</span>}</span><form action={toggleTask}><H v={t.id} n="task" /><button className="knopf zweit">{t.done_at ? "Wieder öffnen" : "Erledigt"}</button></form></li>)}</ul><form action={addTask} style={{ marginTop: "1rem" }}><H v={id} n="project" /><F l="Neue Aufgabe" n="title" req /><F l="Art" n="kind" list={[["aufgabe", "Aufgabe"], ["wiedervorlage", "Wiedervorlage"]]} /><F l="Fällig" n="due" type="date" /><label><input type="checkbox" name="visible" /> Für den Kunden sichtbar</label><button className="knopf zweit">Hinzufügen</button></form></Block>
          <Block t="Änderungsprotokoll"><Changes items={d.changes} /><form action={addChange} style={{ marginTop: "1rem" }}><H v={id} /><F l="Wo?" n="place" req ph="/kurse/, Seitentitel" /><F l="Vorher" n="before" /><F l="Nachher" n="after" req /><F l="Warum?" n="reason" req /><button className="knopf zweit">Eintragen</button></form></Block>
          <Block t="Berichte">{d.reports.map((r) => <div key={r.id}><ReportCard r={r} />{r.published_at ? <p className="leise klein">Veröffentlicht am {day(r.published_at)}</p> : <form action={publishReport}><H v={r.id} /><button className="knopf">Für den Kunden freigeben</button></form>}</div>)}<form action={addReport} style={{ marginTop: "1rem" }}><H v={id} /><F l="Zeitraum" n="period" req ph="1.–28. Februar 2027, verglichen mit den 28 Tagen davor" /><F l="Erledigte Arbeit" n="done" area req /><F l="Gemessene Veränderung (mit Quelle)" n="measured" area req /><F l="Unsicherheiten" n="uncertain" area req /><F l="Nächste Schritte" n="next" area req /><label><input type="checkbox" name="publish" /> Sofort für den Kunden sichtbar</label><button className="knopf zweit">Bericht speichern</button></form></Block>
        </div>
        <div>
          <Block t="Projektstand"><form action={updateProject}><H v={id} /><F l="Phase" n="phase" list={phases} v={d.p.phase} /><F l="Kurztext für den Kunden" n="note" area v={d.p.progress_note} /><button className="knopf zweit">Speichern</button></form></Block>
          <Block t="Wirtschaftlichkeit"><table className="tab"><tbody><tr><th scope="row">Auftragswert</th><td className="z">{euro(d.p.price_cents ?? 0)}</td></tr><tr><th scope="row">Erfasste Zeit</th><td className="z">{hm(time!.m)}</td></tr><tr><th scope="row">Verbleibend</th><td className="z">{hm(c.reserveMinutes)}</td></tr></tbody></table>{c.over && <p className="meldung fehler">Das Zeitbudget ist überschritten. Die zugesagte Leistung bleibt bestehen.</p>}<form action={addTime} style={{ marginTop: "1rem" }}><H v={id} /><F l="Minuten" n="minutes" type="number" req /><F l="Wofür?" n="note" /><button className="knopf zweit">Zeit erfassen</button></form></Block>
          <Block t="Freigaben"><ul className="punkte">{d.approvals.map((a) => <li key={a.id}><div><strong>{a.subject}</strong> <span className={`marke-s${a.status === "freigegeben" ? " gut" : a.status === "korrektur" ? " achtung" : ""}`}>{label(a.status)}</span>{a.comment && <p className="klartext">{a.comment}</p>}{a.decided_at && <p className="leise klein">{a.decided_by}, {day(a.decided_at)}</p>}</div></li>)}</ul><form action={addApproval} style={{ marginTop: "1rem" }}><H v={id} /><F l="Was soll freigegeben werden?" n="subject" req /><F l="Hinweise" n="details" area /><button className="knopf zweit">Freigabe anfordern</button></form></Block>
          <Block t="Dokumente"><ul className="punkte">{d.documents.map((x) => <li key={x.id}><a href={`/portal/dokument/${x.id}/`}>{x.name}</a><span className="leise">{day(x.created_at)}</span></li>)}</ul><form action={addDocument} style={{ marginTop: "1rem" }}><H v={id} /><label className="feld"><span className="label">Datei bis 4 MB</span><input type="file" name="file" required /></label><button className="knopf zweit">Hochladen</button></form></Block>
          <Block t="Kundenzugang"><p>{members.length ? members.map((m) => m.email).join(", ") : "Noch kein Zugang eingerichtet."}</p><form action={inviteCustomer} style={{ marginTop: ".8rem" }}><H v={id} /><button className="knopf zweit">Einladung senden</button></form></Block>
          <Block t="Rechnungen"><ul className="punkte">{inv.map((r) => <li key={r.id}><Link href={`/intern/rechnung/${r.id}/`}>{r.number} · {euro(r.amount_cents)}</Link><span className="marke-s">{label(r.status)}</span>{r.status === "offen" && <form action={setInvoice} className="inline"><H v={r.id} /><button className="knopf zweit" name="status" value="bezahlt">Bezahlt</button><button className="knopf zweit" name="status" value="storniert">Stornieren</button></form>}</li>)}</ul>{gaps.length ? <p className="hinweis klein">Rechnungen sind noch gesperrt. Es fehlt: {gaps.join(", ")}.</p> : d.p.offer_id && <form action={newInvoice} style={{ marginTop: "1rem" }}><H v={id} n="project" /><H v={d.p.offer_id} n="offer" /><F l="Rechnungsanschrift" n="address" area req /><F l="Leistungszeitraum" n="service" req /><F l="Abrechnung" n="period" v="einmalig" ph="einmalig oder 2027-02" /><button className="knopf zweit">Rechnung erstellen</button></form>}</Block>
        </div>
      </div>
    </>
  );
}
