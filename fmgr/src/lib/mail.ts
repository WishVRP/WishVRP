import "server-only";
import nodemailer from "nodemailer";
import { q } from "./db";

/** Schreibt jede Nachricht ins Postausgangsbuch. Ohne SMTP bleibt sie dort als Testpostfach liegen und gilt nicht als versendet. */
export async function sendMail(m: { to: string; subject: string; text: string; html?: string; template?: string; replyTo?: string; anhang?: { name: string; daten: Buffer } }): Promise<"testpostfach" | "gesendet" | "fehler"> {
  let status: "testpostfach" | "gesendet" | "fehler" = "testpostfach", error: string | null = null;
  if (process.env.MAIL_TRANSPORT === "smtp") {
    try {
      const t = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: process.env.SMTP_PORT === "465", requireTLS: process.env.SMTP_PORT !== "465" && process.env.NODE_ENV === "production", connectionTimeout: 6000, greetingTimeout: 6000, socketTimeout: 8000, auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } : undefined });
      await t.sendMail({ from: process.env.MAIL_FROM, to: m.to, subject: m.subject, text: m.text, html: m.html, replyTo: m.replyTo, attachments: m.anhang ? [{ filename: m.anhang.name, content: m.anhang.daten, contentType: "application/pdf" }] : undefined });
      status = "gesendet";
    } catch (e) { status = "fehler"; error = ((e as { code?: string }).code ?? "Versandfehler").slice(0, 200); }
  }
  // Zugestellte Einladungslinks nicht im Klartext aufbewahren: Wer die Datenbank liest, soll damit kein Konto anlegen können.
  const ohneLinks = (t: string) => (status === "gesendet" ? t.replace(/\/(einladung|einwilligung|passwort)\/[\w-]+/g, "/$1/[entfernt]").replace(/\/angebot\/([\w-]+)\/[\w-]+/g, "/angebot/$1/[entfernt]") : t);
  // Zugestellte Check-Berichte bewahren wir nicht auf: Die geprüfte Website soll nicht im Postausgang nachlesbar sein.
  const bericht = status === "gesendet" && m.template === "check-bericht";
  if (bericht) { m = { ...m, subject: "Website-Check", text: "[Bericht zugestellt, Inhalt nicht gespeichert]", html: undefined }; }
  await q("insert into mail_outbox(recipient,subject,body,html,template,status,error) values ($1,$2,$3,$4,$5,$6,$7)", [m.to, m.subject, ohneLinks(m.text), m.html ? ohneLinks(m.html) : null, m.template ?? null, status, error]);
  return status;
}
export const anUns = () => process.env.MAIL_TO || "testpostfach@localhost";
