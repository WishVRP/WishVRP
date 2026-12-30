import "server-only";
import { one, q } from "./db";
export type Project = { id: string; title: string; number: string; status: string; customer_id: string; inquiry_id: string | null; summary: string; preview_url: string | null; handed_over_on: string | null; corrections_used: number; progress_note: string; offer_id: string | null; scope: { korrekturen?: number } | null; price_cents: number | null; offer_key: string | null; offer_number: string | null; offer_status: string | null };
/** Lädt ein Projekt. Kundenansicht enthält nur freigegebene Aufgaben und veröffentlichte Berichte. Zugriff prüft der Aufrufer. */
export async function loadProject(id: string, customer: boolean) {
  const p = await one<Project>("select p.*, o.price_cents, o.offer_key, o.scope, o.number offer_number, o.status offer_status, p.handed_over_on::text handed_over_on from projects p left join offers o on o.id=p.offer_id where p.id=$1", [id]);
  if (!p) return null;
  const [tasks, changes, documents, approvals, reports, messages] = await Promise.all([
    q<{ id: string; title: string; kind: string; due: string | null; done_at: Date | null; visible: boolean; owner: string; code: string | null }>(`select id::text,title,kind,due::text,done_at,visible,owner,code from tasks where project_id=$1 ${customer ? "and visible and kind='aufgabe'" : ""} order by tasks.done_at nulls first, tasks.id`, [id]),
    q<{ id: string; changed_on: string; place: string; before_text: string | null; after_text: string; reason: string }>("select id::text,changed_on::text,place,before_text,after_text,reason from changes where project_id=$1 order by changes.changed_on desc, changes.id desc", [id]),
    q<{ id: string; name: string; source: string; category: string; created_at: Date }>("select id,name,source,category,created_at from documents where project_id=$1 order by created_at desc", [id]),
    q<{ id: string; subject: string; details: string; status: string; comment: string | null; decided_by: string | null; decided_at: Date | null }>("select * from approvals where project_id=$1 order by created_at desc", [id]),
    q<{ id: string; period: string; done: string; measured: string; uncertain: string; next_steps: string; published_at: Date | null }>(`select * from reports where project_id=$1 ${customer ? "and published_at is not null" : ""} order by created_at desc`, [id]),
    q<{ id: string; from_customer: boolean; author: string; kind: string; body: string; created_at: Date; read_at: Date | null }>("select id::text,from_customer,author,kind,body,created_at,read_at from messages where project_id=$1 order by messages.id desc limit 100", [id]),
  ]);
  return { p, tasks, changes, documents, approvals, reports, messages };
}
