import Link from "next/link";
import { day, label, Notice } from "@/components/intern/ui";
import { projektStatus } from "@/lib/business";
import { q } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
export default async function Page({ searchParams }: PageProps<"/intern/projekte">) {
  await requireAdmin();
  const sp = await searchParams, st = typeof sp.status === "string" && sp.status in projektStatus ? sp.status : "";
  const r = await q<{ id: string; number: string; title: string; status: string; created_at: Date; offen: number; neu: number }>("select p.id,p.number,p.title,p.status,p.created_at,(select count(*)::int from tasks t where t.project_id=p.id and done_at is null) offen,(select count(*)::int from messages m where m.project_id=p.id and from_customer and read_at is null) neu from projects p where ($1='' and p.status<>'archiviert') or p.status=$1 order by p.created_at desc limit 300", [st]);
  return <><h1>Projekte</h1><Notice sp={sp} /><nav className="chips" aria-label="Nach Status filtern" style={{ marginTop: "1.5rem" }}><Link href="/intern/projekte/" aria-current={!st ? "true" : undefined}>Alle aktuellen</Link>{Object.entries(projektStatus).map(([k, t]) => <Link key={k} href={`/intern/projekte/?status=${k}`} aria-current={st === k ? "true" : undefined}>{t}</Link>)}</nav>
    <div className="tab-rahmen" tabIndex={0} role="region" aria-label="Projekte" style={{ marginTop: "1.5rem" }}><table className="tab"><thead><tr><th>Nummer</th><th>Projekt</th><th>Status</th><th>Offene Aufgaben</th><th>Angelegt</th></tr></thead><tbody>{r.map((p) => <tr key={p.id}><td>{p.number}</td><td><Link href={`/intern/projekte/${p.id}/`}>{p.title}</Link>{p.neu > 0 && <> <span className="marke-s achtung">{p.neu} neu</span></>}</td><td><span className="marke-s">{label(p.status)}</span></td><td>{p.offen}</td><td>{day(p.created_at)}</td></tr>)}</tbody></table>{!r.length && <p className="leise">Keine Projekte in dieser Ansicht.</p>}</div></>;
}
