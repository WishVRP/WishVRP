import "server-only";
import nodemailer from "nodemailer";
import { env } from "./env";
import { log } from "./log";

export interface Mail {
  to: string;
  subject: string;
  text: string;
}

/** Zuletzt „versendete“ Mails ohne SMTP (nur Entwicklung/Tests) */
export const devOutbox: Mail[] = [];

let transport: ReturnType<typeof nodemailer.createTransport> | null = null;

export async function sendMail(mail: Mail): Promise<void> {
  if (!env.smtpUrl) {
    if (env.isProduction && !env.testMode) log.warn("mail_not_configured", { subject: mail.subject });
    devOutbox.push(mail);
    if (devOutbox.length > 50) devOutbox.shift();
    if (!env.isProduction) log.info("mail_dev", { to: mail.to, subject: mail.subject, text: mail.text });
    return;
  }
  transport ??= nodemailer.createTransport(env.smtpUrl);
  try {
    await transport.sendMail({ from: env.mailFrom, to: mail.to, subject: mail.subject, text: mail.text });
  } catch (e) {
    log.error("mail_failed", { subject: mail.subject, error: String(e) });
  }
}

export function formatEuro(cents: number): string {
  return new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(cents / 100);
}
