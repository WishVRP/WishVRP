import { label } from "@/components/intern/ui";
import { q } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
export default async function Page() {
  await requireAdmin();
  const r = await q<{ id: string; recipient: string; subject: string; body: string; html: string | null; status: string; error: string | null; created_at: Date }>("select id::text,recipient,subject,body,html,status,error,created_at from mail_outbox order by mail_outbox.id desc limit 50");
  return <><h1>Postausgang</h1><p className="leise">{process.env.MAIL_TRANSPORT === "smtp" ? "Versand über SMTP." : "Testbetrieb: Es wird nichts versendet. Alle Nachrichten bleiben hier."}</p><div className="faq" style={{ marginTop: "2rem" }}>{r.map((m) => <details key={m.id}><summary>{m.subject} <span className={`marke-s${m.status === "fehler" ? " achtung" : ""}`}>{m.status === "testpostfach" ? "Testpostfach" : m.status === "fehler" ? `Fehler: ${m.error}` : label(m.status)}</span></summary><div><p className="leise klein">An {m.recipient} · {new Date(m.created_at).toLocaleString("de-DE", { timeZone: "Europe/Berlin" })}</p><p className="klartext">{m.body}</p>{m.html && <details><summary>Ansicht wie im Mailprogramm</summary><iframe className="mail-ansicht" sandbox="" srcDoc={m.html} title={`E-Mail: ${m.subject}`} loading="lazy" /></details>}</div></details>)}</div></>;
}
