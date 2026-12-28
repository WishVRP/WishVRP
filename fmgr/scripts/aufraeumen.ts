/** Löscht nach Frist: unverbindliche Anfragen ohne Auftrag, alte Mails im Postausgang, Zähler, abgelaufene Einladungen. Täglich per Cron ausführen. */
async function main() {
  const { pool, tx } = await import("../src/lib/db");
  const days = Number(process.env.RETENTION_INQUIRY_DAYS ?? 180);
  if (!(days >= 1)) throw new Error("RETENTION_INQUIRY_DAYS muss mindestens 1 sein");
  const n = await tx(async (c) => {
    const old = "select id from inquiries i where created_at < now() - make_interval(days => $1) and not exists (select 1 from offers o where o.inquiry_id=i.id and o.status='angenommen')";
    await c.query(`delete from offers where inquiry_id in (${old}) and status<>'angenommen'`, [days]);
    const a = (await c.query(`delete from inquiries where id in (${old})`, [days])).rowCount;
    const k = (await c.query("delete from customers k where not exists (select 1 from offers where customer_id=k.id) and not exists (select 1 from projects where customer_id=k.id) and not exists (select 1 from inquiries where customer_id=k.id)")).rowCount;
    const m = (await c.query("delete from mail_outbox where created_at < now() - make_interval(days => $1)", [days])).rowCount;
    await c.query("delete from rate_limits where slot < now() - interval '2 days'");
    await c.query("delete from invitations where expires_at < now() - interval '30 days'");
    return { a, k, m };
  });
  console.log(`Gelöscht: ${n.a} Anfragen, ${n.k} Kontakte ohne Vorgang, ${n.m} Nachrichten`);
  await pool.end();
}
main().catch((e) => { console.error((e as Error).message); process.exit(1); });
export {};
