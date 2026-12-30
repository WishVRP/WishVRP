import Link from "next/link";
import { redirect } from "next/navigation";
import { label } from "@/components/intern/ui";
import { q } from "@/lib/db";
import { currentUser } from "@/lib/session";
export default async function Page() {
  const u = await currentUser();
  if (!u) redirect("/anmelden/");
  const r = await q<{ id: string; number: string; title: string; status: string; offen: number }>("select p.id,p.number,p.title,p.status,(select count(*)::int from tasks where project_id=p.id and owner='kunde' and done_at is null)+(select count(*)::int from approvals where project_id=p.id and status='offen') offen from projects p join project_members m on m.project_id=p.id where m.user_id=$1 order by p.created_at desc", [u.id]);
  return <><h1>Meine Projekte</h1>{r.length ? <ul className="punkte" style={{ marginTop: "1.5rem" }}>{r.map((p) => <li key={p.id}><span><Link href={`/portal/${p.id}/`}><strong>{p.title}</strong></Link><br /><span className="leise klein">{p.number}{p.offen > 0 && ` · ${p.offen} ${p.offen === 1 ? "Punkt wartet" : "Punkte warten"} auf Sie`}</span></span><span className="marke-s">{label(p.status)}</span></li>)}</ul> : <p className="leise">Ihrem Konto ist noch kein Projekt zugeordnet.</p>}</>;
}
