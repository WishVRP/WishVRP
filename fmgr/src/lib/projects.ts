import "server-only";
import { one, q } from "./db";
export type Project = { id: string; title: string; phase: string; progress_note: string; offer_id: string | null; price_cents: number | null; offer_key: string | null; number: string | null; offer_status: string | null };
/** Lädt ein Projekt. Kundenansicht enthält nur freigegebene Aufgaben und veröffentlichte Berichte. Zugriff prüft der Aufrufer. */
export async function loadProject(id: string, customer: boolean) {
  const p = await one<Project>("select p.*, o.price_cents, o.offer_key, o.number, o.status offer_status from projects p left join offers o on o.id=p.offer_id where p.id=$1", [id]);
  if (!p) return null;
  const [tasks, changes, documents, approvals, reports] = await Promise.all([
    q<{ id: string; title: string; kind: string; due: string | null; done_at: Date | null; visible: boolean }>(`select id::text,title,kind,due::text,done_at,visible from tasks where project_id=$1 ${customer ? "and visible and kind='aufgabe'" : ""} order by tasks.done_at nulls first, tasks.id`, [id]),
    q<{ id: string; changed_on: string; place: string; before_text: string | null; after_text: string; reason: string }>("select id::text,changed_on::text,place,before_text,after_text,reason from changes where project_id=$1 order by changes.changed_on desc, changes.id desc", [id]),
    q<{ id: string; name: string; created_at: Date }>("select id,name,created_at from documents where project_id=$1 order by created_at desc", [id]),
    q<{ id: string; subject: string; details: string; status: string; comment: string | null; decided_by: string | null; decided_at: Date | null }>("select * from approvals where project_id=$1 order by created_at desc", [id]),
    q<{ id: string; period: string; done: string; measured: string; uncertain: string; next_steps: string; published_at: Date | null }>(`select * from reports where project_id=$1 ${customer ? "and published_at is not null" : ""} order by created_at desc`, [id]),
  ]);
  return { p, tasks, changes, documents, approvals, reports };
}
