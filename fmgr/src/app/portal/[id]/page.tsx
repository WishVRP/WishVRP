import { notFound } from "next/navigation";
import { refresh } from "next/cache";
import { Changes, ReportCard } from "@/components/intern/project-parts";
import { Block, day, F, H, label, phases } from "@/components/intern/ui";
import { isUuid, q } from "@/lib/db";
import { loadProject } from "@/lib/projects";
import { requireProject } from "@/lib/session";

export default async function Page({ params }: PageProps<"/portal/[id]">) {
  const { id } = await params;
  await requireProject(id);
  const d = await loadProject(id, true);
  if (!d) notFound();
  async function decide(f: FormData) {
    "use server";
    const u = await requireProject(id);
    const a = String(f.get("id")), st = String(f.get("status")), c = String(f.get("comment") ?? "").trim().slice(0, 2000);
    if (isUuid(a) && ["freigegeben", "korrektur"].includes(st)) await q("update approvals set status=$3, comment=$4, decided_by=$5, decided_at=now() where id=$1 and project_id=$2 and status='offen'", [a, id, st, c || null, u.name]);
    refresh();
  }
  const done = d.tasks.filter((t) => t.done_at).length;
  return (
    <>
      <h1>{d.p.title}</h1>
      <div className="kacheln"><div><b>{phases.find(([k]) => k === d.p.phase)?.[1]}</b>aktuelle Phase</div><div><b>{done} von {d.tasks.length}</b>Aufgaben erledigt</div></div>
      {d.p.progress_note && <p className="hinweis klartext">{d.p.progress_note}</p>}
      <div className="gitter">
        <div>
          <Block t="Was wir geändert haben"><Changes items={d.changes} /></Block>
          <Block t="Berichte">{d.reports.length ? d.reports.map((r) => <ReportCard key={r.id} r={r} />) : <p className="leise">Der erste Bericht erscheint nach der Auswertung.</p>}</Block>
        </div>
        <div>
          <Block t="Ihre Freigaben">{d.approvals.length ? d.approvals.map((a) => <div key={a.id} style={{ marginBottom: "1.6rem" }}><p><strong>{a.subject}</strong> <span className={`marke-s${a.status === "freigegeben" ? " gut" : ""}`}>{label(a.status)}</span></p>{a.details && <p className="klartext">{a.details}</p>}{a.status === "offen" ? <form action={decide} style={{ marginTop: ".8rem" }}><H v={a.id} /><F l="Anmerkung" n="comment" area /><div className="reihe"><button className="knopf" name="status" value="freigegeben">Freigeben</button><button className="knopf zweit" name="status" value="korrektur">Korrektur wünschen</button></div></form> : <p className="leise klein">{a.decided_by}, {day(a.decided_at)}{a.comment && `: ${a.comment}`}</p>}</div>) : <p className="leise">Zurzeit ist nichts freizugeben.</p>}</Block>
          <Block t="Aufgaben"><ul className="punkte">{d.tasks.map((t) => <li key={t.id}><span className={t.done_at ? "fertig" : ""}>{t.title}</span><span className="leise klein">{t.done_at ? `erledigt ${day(t.done_at)}` : "offen"}</span></li>)}</ul></Block>
          <Block t="Dokumente">{d.documents.length ? <ul className="punkte">{d.documents.map((x) => <li key={x.id}><a href={`/portal/dokument/${x.id}/`}>{x.name}</a><span className="leise">{day(x.created_at)}</span></li>)}</ul> : <p className="leise">Noch keine Dokumente.</p>}</Block>
        </div>
      </div>
    </>
  );
}
