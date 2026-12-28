/** Lädt eine Person als Administrator ein: npm run admin -- name@firma.de */
async function main() {
  const email = process.argv[2];
  if (!email || !/^\S+@\S+$/.test(email)) throw new Error("Aufruf: npm run admin -- name@firma.de");
  const { invite } = await import("../src/lib/invite"), { pool } = await import("../src/lib/db");
  const r = await invite(email, "admin");
  console.log(r.status === "gesendet" ? "Einladung verschickt." : `Einmaliger Link, sieben Tage gültig. Nicht weitergeben:\n${r.link}`);
  await pool.end();
}
main().catch((e) => { console.error((e as Error).message); process.exit(1); });
export {};
