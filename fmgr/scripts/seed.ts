/** Lokale Testdaten: zwei erfundene Kunden mit getrennten Projekten und ein Administrator. Läuft nie im Livebetrieb. */
import fs from "node:fs";
import { randomBytes, randomUUID } from "node:crypto";
async function main() {
  if ((process.env.SITE_MODE || "lokal") !== "lokal") throw new Error("Testdaten gibt es nur bei SITE_MODE=lokal");
  process.env.MAIL_TRANSPORT = "datei";
  const { pool, one, q } = await import("../src/lib/db");
  if (await one("select 1 from customers where email_norm='kontakt@musterschmiede.example'")) { console.log("Testdaten sind schon vorhanden."); await pool.end(); return; }
  const b = await import("../src/lib/business"), { invite, redeem } = await import("../src/lib/invite");
  const pw = () => randomBytes(12).toString("base64url"), out: string[] = [];
  const account = async (email: string, name: string, role: "admin" | "kunde", project?: string) => { const { link } = await invite(email, role, project), p = pw(); await redeem(link.split("/einladung/")[1].replace("/", ""), { name, password: p }); out.push(`${role}: ${email}  ${p}`); };
  await account("admin@fmgr.example", "Testadmin", "admin");
  const base = { privacy: "ja" as const, phone: undefined, findings: undefined, analyseId: undefined, analyseZeit: undefined, direkt: undefined, languages: "Deutsch", locations: "1", system: "WordPress", goal: undefined };
  const make = async (v: { offer: "seo" | "onepager" | "business" | "premium" | "individuell"; domain?: string; service: string; company: string; name: string; email: string; pages?: string }) => {
    const { ref } = await b.createInquiry({ ...base, key: randomUUID(), pages: undefined, domain: undefined, ...v });
    return (await one<{ id: string }>("select id from inquiries where ref=$1", [ref]))!.id;
  };
  const project = async (inq: string) => { const o = await b.createOffer(inq, {}); await b.sendOffer(o); return (await b.acceptOffer(o)).projectId; };
  const p1 = await project(await make({ offer: "seo", domain: "musterschmiede.example", service: "Schmiedekurse", company: "Musterschmiede", name: "Andrea Muster", email: "kontakt@musterschmiede.example", pages: "8 bis 15" }));
  const p2 = await project(await make({ offer: "business", service: "Dachsanierung", company: "Musterdach", name: "Kim Beispiel", email: "buero@musterdach.example", pages: "8 bis 15" }));
  await account("kontakt@musterschmiede.example", "Andrea Muster", "kunde", p1);
  await account("buero@musterdach.example", "Kim Beispiel", "kunde", p2);
  await q("update projects set status='in_bearbeitung', progress_note='Die Kursseiten sind überarbeitet. Als Nächstes folgen Bilder und interne Links.' where id=$1", [p1]);
  await q("insert into changes(project_id,changed_on,place,before_text,after_text,reason) values ($1,current_date-3,'/kurse/zu-zweit/, Seitentitel','Willkommen','Schmiedekurs zu zweit – Ablauf, Termine und Preis','Der alte Titel nannte kein Angebot.'),($1,current_date-1,'/kurse-alt/','Fehlerseite 404','Weiterleitung 301 auf /kurse/','Andere Websites verlinken noch dorthin.')", [p1]);
  await q("insert into approvals(project_id,subject,details) values ($1,'Texte der drei Kursseiten','Bitte prüfen Sie vor allem Dauer und Preis.')", [p1]);
  await q("insert into reports(project_id,period,done,measured,uncertain,next_steps,published_at) values ($1,'Ausgangsmessung, 28 Tage (erfundene Testdaten)','Messwerte gesichert, Technik geprüft.','104 Google-Klicks, 3.900 Impressionen. Quelle: Testdaten.','Noch kein Vergleichszeitraum.','Titel der Kursseiten ändern.',now())", [p1]);
  await q("insert into time_entries(project_id,minutes,note) values ($1,150,'Ausgangsmessung und Titel')", [p1]);
  await q("insert into documents(project_id,name,mime,bytes) values ($1,'Seitenplan.txt','text/plain; charset=utf-8',$2)", [p1, Buffer.from("Seitenplan Musterschmiede (Testdaten)\n/kurse/zu-zweit/\n/kurse/damast/\n")]);
  const i3 = await make({ offer: "seo", domain: "musteraufbereitung.example", service: "Fahrzeugaufbereitung", company: "Musteraufbereitung", name: "Toni Test", email: "info@musteraufbereitung.example" });
  await q("insert into tasks(inquiry_id,title,kind,due) values ($1,'Rückfrage zum System stellen','wiedervorlage',current_date-1)", [i3]);
  fs.writeFileSync(".lokal-zugang.txt", `Nur für die lokale Testumgebung\n${out.join("\n")}\n`, { mode: 0o600 });
  console.log("Testdaten angelegt. Zugänge stehen in .lokal-zugang.txt");
  await pool.end();
}
main().catch((e) => { console.error(e); process.exit(1); });
