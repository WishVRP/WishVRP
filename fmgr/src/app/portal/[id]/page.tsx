import Link from "next/link";
import { notFound } from "next/navigation";
import { aenderung, aufgabeFertig, dateiLoeschen, entscheiden, hochladen, mehraufwand, nachricht, supportAufgabe, supportBuchen } from "./actions";
import { Changes, Messages, ReportCard } from "@/components/intern/project-parts";
import { Block, day, F, H, label, Notice } from "@/components/intern/ui";
import { SubmitKnopf } from "@/components/intern/submit";
import { angebotName, euro, supportPreis } from "@/config/katalog";
import { offerLink, offerPriceText, type OfferRow } from "@/lib/business";
import { erlaubt } from "@/lib/dateien";
import { q } from "@/lib/db";
import { katalogFrisch } from "@/lib/inhalte";
import { loadProject } from "@/lib/projects";
import { requireProject } from "@/lib/session";
import { vertraege } from "@/lib/support";

const weg = [["angenommen", "Bestätigt"], ["materialien_fehlen", "Unterlagen"], ["in_bearbeitung", "Umsetzung"], ["kundenfreigabe", "Ihre Freigabe"], ["abgeschlossen", "Übergabe"]] as const;
export default async function Page({ params, searchParams }: PageProps<"/portal/[id]">) {
  const { id } = await params;
  await requireProject(id);
  const [d, k, angebote, sup, anfragen] = await Promise.all([
    loadProject(id, true), katalogFrisch(),
    q<OfferRow>("select *,valid_until::text valid_until from offers where project_id=$1 and status in ('gesendet','angenommen') order by created_at desc", [id]),
    vertraege("where s.project_id=$1", [id]),
    q<{ id: string; ref: string; subject: string; status: string; is_defect: boolean; extra_minutes: number | null; extra_cents: number | null; created_at: Date }>("select id,ref,subject,status,is_defect,extra_minutes,extra_cents,created_at from support_requests where project_id=$1 order by created_at desc limit 20", [id]),
  ]);
  if (!d) notFound();
  const meine = d.tasks.filter((t) => t.owner === "kunde"), unsere = d.tasks.filter((t) => t.owner !== "kunde"), fertig = unsere.filter((t) => t.done_at).length;
  const st = d.p.status === "korrekturphase" ? "in_bearbeitung" : d.p.status === "archiviert" ? "abgeschlossen" : d.p.status, pos = weg.findIndex(([x]) => x === st);
  const aktiv = sup.find((x) => x.status === "aktiv"), uebergeben = !!d.p.handed_over_on;
  return (
    <>
      <h1>{d.p.title}</h1><p className="leise">{d.p.number} · <span className="marke-s">{label(d.p.status)}</span></p>
      <Notice sp={await searchParams} />
      {pos >= 0 && <ol className="stufen" aria-label="Projektverlauf">{weg.map(([x, t], i) => <li key={x} aria-current={i === pos ? "step" : undefined} className={i < pos || st === "abgeschlossen" ? "fertig" : ""}>{t}</li>)}</ol>}
      {d.p.progress_note && <p className="hinweis klartext">{d.p.progress_note}</p>}
      <div className="gitter">
        <div>
          {meine.some((t) => !t.done_at) && <Block t="Das brauchen wir von Ihnen"><ul className="punkte">{meine.filter((t) => !t.done_at).map((t) => <li key={t.id}><span>{t.title}</span><form action={aufgabeFertig}><H n="projekt" v={id} /><H n="aufgabe" v={t.id} /><button className="knopf zweit">Ist erledigt</button></form></li>)}</ul></Block>}
          {(d.p.preview_url || d.approvals.length > 0) && <Block t="Vorschau und Freigabe">
            {d.p.preview_url && <p><a className="knopf" href={d.p.preview_url} rel="noopener noreferrer" target="_blank">Vorschau öffnen<span className="vh"> (neues Fenster)</span></a></p>}
            {d.approvals.map((a) => <div key={a.id} style={{ marginTop: "1.4rem" }}><p><strong>{a.subject}</strong> <span className={`marke-s${a.status === "freigegeben" ? " gut" : ""}`}>{label(a.status)}</span></p>{a.details && <p className="klartext">{a.details}</p>}{a.status === "offen" ? <form action={entscheiden} style={{ marginTop: ".8rem" }}><H n="projekt" v={id} /><H v={a.id} /><F l="Anmerkung" n="comment" area /><div className="reihe"><button className="knopf" name="status" value="freigegeben">Freigeben</button><button className="knopf zweit" name="status" value="korrektur">Korrektur wünschen</button></div></form> : <p className="leise klein">{a.decided_by}, {day(a.decided_at)}{a.comment && `: ${a.comment}`}</p>}</div>)}
            {d.p.status === "kundenfreigabe" && <form action={aenderung} style={{ marginTop: "1.6rem" }}><H n="projekt" v={id} /><F l="Änderungswünsche, bitte gesammelt" n="text" area req /><p className="leise klein">{d.p.scope?.korrekturen ? `Genutzt: ${d.p.corrections_used} von ${d.p.scope.korrekturen} Korrekturrunden.` : ""}</p><button className="knopf zweit">Änderungswünsche senden</button></form>}</Block>}
          <Block t="Dateien und Texte senden">
            <form action={hochladen}><H n="projekt" v={id} /><F l="Was ist das?" n="art" list={[["logo", "Logo"], ["bild", "Bild"], ["text", "Textdatei"], ["dokument", "Anderes Dokument"]]} />{meine.some((t) => !t.done_at) && <F l="Gehört zu" n="aufgabe" list={[["", "keiner Aufgabe"], ...meine.filter((t) => !t.done_at).map((t): [string, string] => [t.id, t.title])]} />}<label className="feld"><span className="label">Datei, höchstens 4 MB</span><input type="file" name="datei" accept={erlaubt} required /></label><F l="Hinweis dazu (freiwillig)" n="notiz" /><SubmitKnopf t="Hochladen" laeuft="Wird hochgeladen …" /></form>
            <form action={nachricht} style={{ marginTop: "1.8rem" }}><H n="projekt" v={id} /><H n="art" v="text" /><F l="Oder Text direkt einfügen" n="text" area /><button className="knopf zweit">Text senden</button></form>
          </Block>
          <Block t="Dokumente">{d.documents.length ? <ul className="punkte">{d.documents.map((x) => <li key={x.id}><span><a href={`/portal/dokument/${x.id}/`}>{x.name}</a><br /><span className="leise klein">{x.source === "kunde" ? `${label(x.category)} von Ihnen` : "von FMGR"} · {day(x.created_at)}</span></span>{x.source === "kunde" && <form action={dateiLoeschen}><H n="projekt" v={id} /><H n="datei" v={x.id} /><button className="knopf zweit" aria-label={`${x.name} löschen`}>Löschen</button></form>}</li>)}</ul> : <p className="leise">Noch keine Dokumente.</p>}</Block>
          {(d.changes.length > 0 || d.reports.length > 0) && <Block t="Dokumentation">{d.reports.map((r) => <ReportCard key={r.id} r={r} />)}<Changes items={d.changes} /></Block>}
        </div>
        <div>
          <Block t="Nachrichten"><form action={nachricht}><H n="projekt" v={id} /><F l="Ihre Nachricht" n="text" area req /><p className="leise klein">Bitte keine Passwörter.</p><button className="knopf zweit">Nachricht senden</button></form><Messages items={d.messages} /></Block>
          <Block t="Stand der Arbeit"><p>{unsere.length ? `${fertig} von ${unsere.length} Aufgaben erledigt` : "Die Aufgaben folgen nach der Auftragsbestätigung."}</p>{unsere.length > 0 && <details><summary>Aufgaben ansehen</summary><ul className="punkte">{unsere.map((t) => <li key={t.id}><span className={t.done_at ? "fertig" : ""}>{t.title}</span><span className="leise klein">{t.done_at ? `erledigt ${day(t.done_at)}` : "offen"}</span></li>)}</ul></details>}</Block>
          <Block t="Angebote">{angebote.length ? <ul className="punkte">{angebote.map((o) => <li key={o.id}><span><a href={offerLink(o.id)}>{o.number}</a><br /><span className="leise klein">{angebotName(k, o.offer_key)}, {offerPriceText(o)}</span></span><a href={`${offerLink(o.id)}pdf/`}>PDF</a></li>)}</ul> : <p className="leise">Noch kein Angebot.</p>}</Block>
          <Block t="Support">
            {sup.map((x) => <div key={x.id} style={{ marginBottom: "1.2rem" }}><p><strong>{x.number}</strong> <span className={`marke-s${x.status === "aktiv" ? " gut" : ""}`}>{label(x.status)}</span><br /><span className="leise klein">{day(x.starts_on)} bis {day(x.ends_on)}, endet von selbst</span></p>{x.monat && <><p style={{ marginTop: ".5rem" }}><b>{x.rest} von {x.minutes} Minuten</b> frei bis {day(x.monat.bis)}</p><meter min={0} max={x.minutes} value={x.rest} aria-label="Verbleibendes Kontingent" /></>}</div>)}
            {anfragen.length > 0 && <ul className="punkte">{anfragen.map((x) => <li key={x.id}><div><strong>{x.subject}</strong> <span className="marke-s">{label(x.status)}</span><p className="leise klein">{x.ref}{x.is_defect && " · Mangel, kostenlos"}</p>{x.status === "zustimmung" && <form action={mehraufwand}><H n="projekt" v={id} /><H v={x.id} /><p>Dafür brauchen wir zusätzlich {x.extra_minutes} Minuten für {euro(x.extra_cents!, true)}. Sind Sie einverstanden?</p><div className="reihe"><button className="knopf" name="wahl" value="ja">Ja, zustimmen</button><button className="knopf zweit" name="wahl" value="nein">Nein</button></div></form>}</div></li>)}</ul>}
            {(aktiv || uebergeben) && <details><summary>{aktiv ? "Aufgabe oder Mangel melden" : "Mangel an unserer Arbeit melden"}</summary><form action={supportAufgabe} style={{ marginTop: ".8rem" }}><H n="projekt" v={id} />{aktiv ? <F l="Art" n="art" list={[["support", "Aufgabe für den Support"], ["mangel", "Fehler in unserer Arbeit (kostenlos)"]]} /> : <H n="art" v="mangel" />}<F l="Kurz gesagt" n="betreff" req /><F l="Beschreibung" n="text" area req /><button className="knopf zweit">Absenden</button></form></details>}
            {uebergeben ? <details><summary>{sup.length ? "Support nachbuchen" : "Support buchen"}</summary><form action={supportBuchen} style={{ marginTop: ".8rem" }}><H n="projekt" v={id} /><F l="Laufzeit" n="months" list={Array.from({ length: k.support.maxMonate }, (_, m): [string, string] => { const p = supportPreis(k.support, m + 1); return [String(m + 1), `${m + 1} ${m ? "Monate" : "Monat"}: ${euro(p.monatCents, true)} monatlich, zusammen ${euro(p.gesamtCents, true)}`]; })} /><p className="leise klein">Endet nach der Laufzeit von selbst. Der Vertrag beginnt erst mit unserer Bestätigung.</p><button className="knopf zweit">Unverbindlich anfragen</button></form></details> : <p className="leise">Support ist freiwillig und beginnt frühestens nach der Übergabe. <Link href="/support/">Mehr dazu</Link></p>}
          </Block>
        </div>
      </div>
    </>
  );
}
