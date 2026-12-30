import Link from "next/link";
import { day, label } from "@/components/intern/ui";
import { angebotName } from "@/config/katalog";
import { q } from "@/lib/db";
import { getKatalog } from "@/lib/inhalte";
import { requireAdmin } from "@/lib/session";
export default async function Page() {
  await requireAdmin();
  const k = await getKatalog(), r = await q<{ id: string; ref: string; company: string; offer_key: string; status: string; created_at: Date; mail_ok: boolean; geplant: boolean }>("select id,ref,company,offer_key,status,created_at,mail_ok,(plan is not null) geplant from inquiries order by created_at desc limit 200");
  return <><h1>Anfragen</h1><div className="tab-rahmen" tabIndex={0} role="region" aria-label="Anfragen" style={{ marginTop: "2rem" }}><table className="tab"><thead><tr><th>Nummer</th><th>Firma</th><th>Leistung</th><th>Weg</th><th>Status</th><th>Eingang</th></tr></thead><tbody>{r.map((i) => <tr key={i.id}><td><Link href={`/intern/anfragen/${i.id}/`}>{i.ref}</Link></td><td>{i.company}</td><td>{i.offer_key === "unsicher" ? "Beratung" : angebotName(k, i.offer_key)}</td><td>{i.geplant ? "Konfigurator" : "Formular"}</td><td><span className="marke-s">{label(i.status)}</span>{!i.mail_ok && <> <span className="marke-s achtung">Mail nicht versendet</span></>}</td><td>{day(i.created_at)}</td></tr>)}</tbody></table>{!r.length && <p className="leise">Noch keine Anfragen.</p>}</div></>;
}
