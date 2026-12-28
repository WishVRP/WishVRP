import "server-only";
import nodemailer from "nodemailer";
import { q } from "./db";

/** Schreibt jede Nachricht ins Postausgangsbuch. Ohne SMTP bleibt sie dort als Testpostfach liegen und gilt nicht als versendet. */
export async function sendMail(m: { to: string; subject: string; text: string; replyTo?: string }): Promise<"testpostfach" | "gesendet" | "fehler"> {
  let status: "testpostfach" | "gesendet" | "fehler" = "testpostfach", error: string | null = null;
  if (process.env.MAIL_TRANSPORT === "smtp") {
    try {
      const t = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: process.env.SMTP_PORT === "465", requireTLS: process.env.SMTP_PORT !== "465" && process.env.NODE_ENV === "production", connectionTimeout: 6000, greetingTimeout: 6000, socketTimeout: 8000, auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } : undefined });
      await t.sendMail({ from: process.env.MAIL_FROM, to: m.to, subject: m.subject, text: m.text, replyTo: m.replyTo });
      status = "gesendet";
    } catch (e) { status = "fehler"; error = ((e as { code?: string }).code ?? "Versandfehler").slice(0, 200); }
  }
  // Zugestellte Einladungslinks nicht im Klartext aufbewahren: Wer die Datenbank liest, soll damit kein Konto anlegen können.
  const body = status === "gesendet" ? m.text.replace(/\/einladung\/[\w-]+/g, "/einladung/[entfernt]") : m.text;
  await q("insert into mail_outbox(recipient,subject,body,status,error) values ($1,$2,$3,$4,$5)", [m.to, m.subject, body, status, error]);
  return status;
}
