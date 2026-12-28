import Link from "next/link";
import { day, phases } from "@/components/intern/ui";
import { q } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
export default async function Page() {
  await requireAdmin();
  const r = await q<{ id: string; title: string; phase: string; created_at: Date; offen: number }>("select p.id,p.title,p.phase,p.created_at,(select count(*)::int from tasks t where t.project_id=p.id and done_at is null) offen from projects p order by p.created_at desc");
  return <><h1>Projekte</h1><div className="tab-rahmen" style={{ marginTop: "2rem" }}><table className="tab"><thead><tr><th>Projekt</th><th>Phase</th><th>Offene Aufgaben</th><th>Start</th></tr></thead><tbody>{r.map((p) => <tr key={p.id}><td><Link href={`/intern/projekte/${p.id}/`}>{p.title}</Link></td><td>{phases.find(([k]) => k === p.phase)?.[1]}</td><td>{p.offen}</td><td>{day(p.created_at)}</td></tr>)}</tbody></table>{!r.length && <p className="leise">Ein Projekt entsteht, sobald ein Angebot angenommen ist.</p>}</div></>;
}
