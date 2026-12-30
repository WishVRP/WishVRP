import Link from "next/link";
import { notFound } from "next/navigation";
import { addApproval, addChange, addCost, addDocument, addMessage, addPayment, addReport, addTask, addTime, deleteProject, inviteCustomer, newInvoice, publishReport, setInvoice, toggleTask, updateProject } from "../../actions";
import { Changes, Messages, ReportCard } from "@/components/intern/project-parts";
import { Block, day, F, H, label, Notice } from "@/components/intern/ui";
import { euro } from "@/config/katalog";
import { ergebnis, projektZahlen } from "@/lib/auswertung";
import { invoiceGaps, projektStatus } from "@/lib/business";
import { hm } from "@/lib/calc";
import { isUuid, q } from "@/lib/db";
import { loadProject } from "@/lib/projects";
import { requireAdmin } from "@/lib/session";

export default async function Page({ params, searchParams }: PageProps<"/intern/projekte/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const d = isUuid(id) ? await loadProject(id, false) : null;
  if (!d) notFound();
  const [z, inv, members, buch] = await Promise.all([
    projektZahlen(id),
    q<{ id: string; number: string; status: string; amount_cents: number; period: string }>("select id,number,status,amount_cents,period from invoices where offer_id=$1 order by created_at desc", [d.p.offer_id]),
    q<{ email: string }>('select u.email from project_members m join "user" u on u.id=m.user_id where m.project_id=$1', [id]),
    q<{ am: string; art: string; text: string; cents: number }>("select received_on::text am,'Zahlung' art,note text,cents from payments where project_id=$1 union all select spent_on::text,'Kosten',note,-cents from costs where project_id=$1 order by 1 desc", [id]),
  ]);
  const e = ergebnis(z), gaps = await invoiceGaps();
  return (
    <>
      <p><Link href="/intern/projekte/">Alle Projekte</Link></p><h1>{d.p.title}</h1>
      <p className="leise">{d.p.number} · <span className="marke-s">{label(d.p.status)}</span> · <Link href={`/intern/kunden/${d.p.customer_id}/`}>Kunde</Link>{d.p.inquiry_id && <> · <Link href={`/intern/anfragen/${d.p.inquiry_id}/`}>Anfrage und Angebote</Link></>}</p>
      {d.p.offer_status === "storniert" && <p className="meldung fehler">Das Angebot zu diesem Projekt wurde storniert.</p>}
      <Notice sp={await searchParams} />
      <div className="gitter">
        <div>
          {d.p.summary && <Block t="Zusammenfassung"><p className="klartext">{d.p.summary}</p></Block>}
          <Block t="Aufgaben"><ul className="punkte">{d.tasks.map((t) => <li key={t.id}><span className={t.done_at ? "fertig" : ""}>{t.title}{t.due && ` · ${day(t.due)}`}{t.owner === "kunde" ? <span className="leise klein"> (vom Kunden)</span> : !t.visible && <span className="leise klein"> (nur intern)</span>}</span><form action={toggleTask}><H v={t.id} n="task" /><button className="knopf zweit">{t.done_at ? "Wieder öffnen" : "Erledigt"}</button></form></li>)}</ul><form action={addTask} style={{ marginTop: "1rem" }}><H v={id} n="project" /><F l="Neue Aufgabe" n="title" req /><F l="Art" n="kind" list={[["aufgabe", "Aufgabe"], ["wiedervorlage", "Wiedervorlage"]]} /><F l="Fällig" n="due" type="date" /><label><input type="checkbox" name="visible" /> Für den Kunden sichtbar</label><button className="knopf zweit">Hinzufügen</button></form></Block>
          <Block t="Nachrichten"><Messages items={d.messages} /><form action={addMessage} style={{ marginTop: "1rem" }}><H v={id} /><F l="Nachricht an den Kunden (im Kundenbereich sichtbar)" n="text" area req /><button className="knopf zweit">Senden und als gelesen markieren</button></form></Block>
          <Block t="Änderungsprotokoll"><Changes items={d.changes} /><form action={addChange} style={{ marginTop: "1rem" }}><H v={id} /><F l="Wo?" n="place" req ph="/kurse/, Seitentitel" /><F l="Vorher" n="before" /><F l="Nachher" n="after" req /><F l="Warum?" n="reason" req /><button className="knopf zweit">Eintragen</button></form></Block>
          <Block t="Dokumentation">{d.reports.map((r) => <div key={r.id}><ReportCard r={r} />{r.published_at ? <p className="leise klein">Veröffentlicht am {day(r.published_at)}</p> : <form action={publishReport}><H v={r.id} /><button className="knopf">Für den Kunden freigeben</button></form>}</div>)}<form action={addReport} style={{ marginTop: "1rem" }}><H v={id} /><F l="Titel oder Zeitraum" n="period" req ph="Abschlussdokumentation" /><F l="Erledigte Arbeit" n="done" area req /><F l="Vorher und nachher (mit Quelle)" n="measured" area req /><F l="Unsicherheiten" n="uncertain" area req /><F l="Empfehlungen" n="next" area req /><label><input type="checkbox" name="publish" /> Sofort für den Kunden sichtbar</label><button className="knopf zweit">Speichern</button></form></Block>
        </div>
        <div>
          <Block t="Projektstand"><form action={updateProject}><H v={id} /><F l="Status" n="status" list={Object.entries(projektStatus)} v={d.p.status} /><F l="Kurztext für den Kunden" n="note" area v={d.p.progress_note} /><F l="Vorschaulink (https)" n="vorschau" v={d.p.preview_url ?? ""} ph="https://" /><label><input type="checkbox" name="mail" /> Kunden per E-Mail informieren, wenn sich der Status ändert</label><button className="knopf">Speichern</button></form>{d.p.handed_over_on && <p className="leise klein">Übergeben am {day(d.p.handed_over_on)}. Genutzte Korrekturrunden: {d.p.corrections_used}.</p>}</Block>
          <Block t="Wirtschaftlichkeit (intern)"><table className="tab"><tbody>
            <tr><th scope="row">Verkaufspreis</th><td className="z">{euro(z.verkauf)}</td></tr>{z.support > 0 && <tr><th scope="row">Gebuchter Support</th><td className="z">{euro(z.support, true)}</td></tr>}
            <tr><th scope="row">Arbeitszeit gesamt</th><td className="z">{hm(z.gesamt)}</td></tr><tr><th scope="row">davon aktiv</th><td className="z">{hm(z.aktiv)}</td></tr><tr><th scope="row">davon automatisiert</th><td className="z">{hm(z.automatisiert)}</td></tr>
            <tr><th scope="row">Software</th><td className="z">{euro(z.software, true)}</td></tr><tr><th scope="row">Fremdkosten</th><td className="z">{euro(z.fremd, true)}</td></tr><tr><th scope="row">Sonstige Kosten</th><td className="z">{euro(z.sonstige, true)}</td></tr>
            <tr><th scope="row">Deckungsbeitrag</th><td className="z"><strong>{euro(e.deckung, true)}</strong></td></tr><tr><th scope="row">Umsatz je aktiver Stunde</th><td className="z">{e.jeStunde === null ? "noch keine Zeit erfasst" : euro(e.jeStunde, true)}</td></tr><tr><th scope="row">Eingegangene Zahlungen</th><td className="z">{euro(z.eingang, true)}</td></tr></tbody></table>
            <details style={{ marginTop: "1rem" }}><summary>Zeit erfassen</summary><form action={addTime} style={{ marginTop: ".8rem" }}><H v={id} /><F l="Minuten" n="minutes" type="number" req /><F l="Art" n="kind" list={[["aktiv", "Aktive Arbeitszeit"], ["automatisiert", "Automatisierte Prozesszeit"], ["sonstig", "Sonstige Zeit"]]} /><F l="Wofür?" n="note" /><button className="knopf zweit">Zeit speichern</button></form></details>
            <details><summary>Kosten erfassen</summary><form action={addCost} style={{ marginTop: ".8rem" }}><H v={id} /><F l="Betrag in Euro" n="betrag" req /><F l="Art der Kosten" n="kind" list={[["software", "Software"], ["fremd", "Fremdleistung"], ["sonstige", "Sonstiges"]]} /><F l="Notiz" n="note" /><button className="knopf zweit">Kosten speichern</button></form></details>
            {d.p.offer_id && <details><summary>Zahlungseingang erfassen</summary><form action={addPayment} style={{ marginTop: ".8rem" }}><H v={id} /><F l="Eingegangener Betrag in Euro" n="betrag" req /><F l="Eingang am" n="am" type="date" req /><F l="Notiz" n="note" /><p className="leise klein">Nur nach Kontoauszug. Rechnungen, die Sie unten als bezahlt markieren, zählen schon mit.</p><button className="knopf zweit">Zahlung speichern</button></form></details>}
            {buch.length > 0 && <ul className="klein" style={{ marginTop: ".8rem" }}>{buch.map((b, n) => <li key={n}>{day(b.am)} · {b.art} · {euro(b.cents, true)}{b.text && ` · ${b.text}`}</li>)}</ul>}</Block>
          <Block t="Freigaben"><ul className="punkte">{d.approvals.map((a) => <li key={a.id}><div><strong>{a.subject}</strong> <span className={`marke-s${a.status === "freigegeben" ? " gut" : a.status === "korrektur" ? " achtung" : ""}`}>{label(a.status)}</span>{a.comment && <p className="klartext">{a.comment}</p>}{a.decided_at && <p className="leise klein">{a.decided_by}, {day(a.decided_at)}</p>}</div></li>)}</ul><form action={addApproval} style={{ marginTop: "1rem" }}><H v={id} /><F l="Was soll freigegeben werden?" n="subject" req /><F l="Hinweise" n="details" area /><button className="knopf zweit">Freigabe anfordern</button></form></Block>
          <Block t="Dokumente und Unterlagen"><ul className="punkte">{d.documents.map((x) => <li key={x.id}><span><a href={`/portal/dokument/${x.id}/`}>{x.name}</a>{x.source === "kunde" && <span className="leise klein"> · {label(x.category)} vom Kunden</span>}</span><span className="leise">{day(x.created_at)}</span></li>)}</ul><form action={addDocument} style={{ marginTop: "1rem" }}><H v={id} /><label className="feld"><span className="label">Datei bis 4 MB</span><input type="file" name="file" required /></label><button className="knopf zweit">Hochladen</button></form></Block>
          <Block t="Kundenzugang"><p>{members.length ? members.map((m) => m.email).join(", ") : "Noch kein Zugang eingerichtet."}</p><form action={inviteCustomer} style={{ marginTop: ".8rem" }}><H v={id} /><button className="knopf zweit">Einladung senden</button></form></Block>
          <Block t="Rechnungen"><ul className="punkte">{inv.map((r) => <li key={r.id}><Link href={`/intern/rechnung/${r.id}/`}>{r.number} · {euro(r.amount_cents)}</Link><span className="marke-s">{label(r.status)}</span>{r.status === "offen" && <form action={setInvoice} className="inline"><H v={r.id} /><button className="knopf zweit" name="status" value="bezahlt">Bezahlt</button><button className="knopf zweit" name="status" value="storniert">Stornieren</button></form>}</li>)}</ul>{gaps.length ? <p className="hinweis klein">Rechnungen sind noch gesperrt. Es fehlt: {gaps.join(", ")}.</p> : d.p.offer_id && <form action={newInvoice} style={{ marginTop: "1rem" }}><H v={id} n="project" /><H v={d.p.offer_id} n="offer" /><F l="Rechnungsanschrift" n="address" area req /><F l="Leistungszeitraum" n="service" req /><H v="einmalig" n="period" /><button className="knopf zweit">Rechnung erstellen</button></form>}</Block>
          {!d.p.offer_id && <Block t="Löschen"><form action={deleteProject}><H v={id} /><label><input type="checkbox" name="ok" /> Projekt samt Unterlagen und Entwürfen endgültig löschen</label><button className="knopf zweit">Projekt löschen</button></form></Block>}
        </div>
      </div>
    </>
  );
}
