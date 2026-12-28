import Link from "next/link";
import { redirect } from "next/navigation";
import { phases } from "@/components/intern/ui";
import { q } from "@/lib/db";
import { currentUser } from "@/lib/session";
export default async function Page() {
  const u = await currentUser();
  if (!u) redirect("/anmelden/");
  const r = await q<{ id: string; title: string; phase: string }>("select p.id,p.title,p.phase from projects p join project_members m on m.project_id=p.id where m.user_id=$1 order by p.created_at desc", [u.id]);
  return <><h1>Meine Projekte</h1>{r.length ? <ul className="punkte" style={{ marginTop: "1.5rem" }}>{r.map((p) => <li key={p.id}><Link href={`/portal/${p.id}/`}><strong>{p.title}</strong></Link><span className="marke-s">{phases.find(([k]) => k === p.phase)?.[1]}</span></li>)}</ul> : <p className="leise">Ihrem Konto ist noch kein Projekt zugeordnet.</p>}</>;
}
