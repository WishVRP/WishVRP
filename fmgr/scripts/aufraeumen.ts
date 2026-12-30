/** Beendet abgelaufenen Support, erinnert einmalig an das Ende und löscht nach Frist: unverbindliche Anfragen und Projekte ohne Auftrag, erledigte Supportanfragen ohne Vertrag, nicht bestätigte Einwilligungen, alte Mails im Postausgang, Zähler, abgelaufene Einladungen. Täglich per Cron ausführen. */
async function main() {
  const { pool, tx } = await import("../src/lib/db");
  const days = Number(process.env.RETENTION_INQUIRY_DAYS ?? 180);
  if (!(days >= 1)) throw new Error("RETENTION_INQUIRY_DAYS muss mindestens 1 sein");
  const { supportPflege } = await import("../src/lib/support");
  const n = await tx(async (c) => {
    // Projekte ohne Auftrag samt ihren Entwürfen. Alles mit Annahme, Zahlung, Rechnung oder Supportvertrag bleibt.
    const lose = "select id from projects p where offer_id is null and created_at < now() - make_interval(days => $1) and status in ('neue_anfrage','in_pruefung','angebot_erstellt','angebot_versendet','abgelehnt') and not exists (select 1 from offers o where o.project_id=p.id and o.status='angenommen') and not exists (select 1 from payments where project_id=p.id) and not exists (select 1 from support_contracts where project_id=p.id)";
    await c.query("delete from support_requests where contract_id is null and (closed_at is not null or project_id is null) and created_at < now() - make_interval(days => $1)", [days]);
    await c.query(`delete from support_requests where project_id in (${lose})`, [days]);
    await c.query(`delete from offers where project_id in (${lose})`, [days]);
    const p = (await c.query(`delete from projects where id in (${lose})`, [days])).rowCount;
    const old = "select id from inquiries i where created_at < now() - make_interval(days => $1) and not exists (select 1 from offers o where o.inquiry_id=i.id and o.status='angenommen') and not exists (select 1 from projects p where p.inquiry_id=i.id)";
    await c.query(`delete from offers where inquiry_id in (${old}) and status<>'angenommen'`, [days]);
    const a = (await c.query(`delete from inquiries where id in (${old})`, [days])).rowCount;
    const k = (await c.query("delete from customers k where not exists (select 1 from offers where customer_id=k.id) and not exists (select 1 from projects where customer_id=k.id) and not exists (select 1 from inquiries where customer_id=k.id) and not exists (select 1 from support_contracts where customer_id=k.id) and not exists (select 1 from support_requests where customer_id=k.id)")).rowCount;
    const m = (await c.query("delete from mail_outbox where created_at < now() - make_interval(days => $1)", [days])).rowCount;
    await c.query("delete from rate_limits where slot < now() - interval '2 days'");
    await c.query("delete from invitations where expires_at < now() - interval '30 days'");
    await c.query("delete from consents where confirmed_at is null and created_at < now() - interval '7 days'");
    return { a, k, m, p };
  });
  const s = await supportPflege();
  console.log(`Support: ${s.beendet} beendet, ${s.erinnert} erinnert`);
  console.log(`Gelöscht: ${n.a} Anfragen, ${n.p} Projekte ohne Auftrag, ${n.k} Kontakte ohne Vorgang, ${n.m} Nachrichten`);
  await pool.end();
}
main().catch((e) => { console.error((e as Error).message); process.exit(1); });
export {};
