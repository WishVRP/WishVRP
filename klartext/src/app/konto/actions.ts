"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { FormState } from "@/components/ui/action-form";
import { deleteAccount, deleteUserData } from "@/lib/account";
import {
  authenticate,
  changePassword,
  createUser,
  endSession,
  findUserByEmail,
  getCurrentUser,
  isValidEmail,
  passwordProblem,
  requestPasswordReset,
  resetPassword,
  startSession,
} from "@/lib/auth";
import { verifyPassword } from "@/lib/crypto";
import { clientIdentity, rateLimit } from "@/lib/rate-limit";

function safeNext(v: FormDataEntryValue | null): string {
  const s = typeof v === "string" ? v : "";
  return s.startsWith("/") && !s.startsWith("//") ? s : "/konto/";
}

async function ip() {
  return clientIdentity(await headers());
}

export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!(await rateLimit("login", `${await ip()}|${email.toLowerCase()}`, 8, 900))) return { error: "Zu viele Anmeldeversuche. Bitte warte 15 Minuten." };
  const user = await authenticate(email, password);
  if (!user) return { error: "E-Mail-Adresse oder Passwort ist falsch." };
  await startSession(user.id);
  redirect(safeNext(form.get("next")));
}

export async function registerAction(_: FormState, form: FormData): Promise<FormState> {
  if (String(form.get("website") ?? "")) return { error: "Ungültige Anfrage." };
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!(await rateLimit("register", await ip(), 5, 3600))) return { error: "Zu viele Registrierungen. Bitte später erneut versuchen." };
  if (!isValidEmail(email)) return { error: "Bitte gib eine gültige E-Mail-Adresse ein." };
  const problem = passwordProblem(password);
  if (problem) return { error: problem };
  if (form.get("terms") !== "on") return { error: "Bitte akzeptiere die AGB und die Datenschutzerklärung." };
  if (await findUserByEmail(email)) return { error: "Für diese E-Mail-Adresse gibt es bereits ein Konto. Bitte melde dich an." };
  const user = await createUser(email, password);
  await startSession(user.id);
  redirect(safeNext(form.get("next")));
}

export async function logoutAction() {
  await endSession();
  redirect("/");
}

export async function forgotAction(_: FormState, form: FormData): Promise<FormState> {
  const email = String(form.get("email") ?? "").trim();
  if (!(await rateLimit("forgot", await ip(), 5, 3600))) return { error: "Zu viele Anfragen. Bitte später erneut versuchen." };
  if (isValidEmail(email)) await requestPasswordReset(email);
  return { ok: "Falls ein Konto mit dieser Adresse existiert, haben wir dir einen Link zum Zurücksetzen geschickt." };
}

export async function resetAction(_: FormState, form: FormData): Promise<FormState> {
  const token = String(form.get("token") ?? "");
  const password = String(form.get("password") ?? "");
  const problem = passwordProblem(password);
  if (problem) return { error: problem };
  if (!(await resetPassword(token, password))) return { error: "Der Link ist ungültig oder abgelaufen. Bitte fordere einen neuen an." };
  redirect("/konto/anmelden/?hinweis=passwort-geaendert");
}

export async function changePasswordAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Bitte melde dich an." };
  if (!(await verifyPassword(String(form.get("current") ?? ""), user.passwordHash))) return { error: "Das aktuelle Passwort ist falsch." };
  const next = String(form.get("password") ?? "");
  const problem = passwordProblem(next);
  if (problem) return { error: problem };
  await changePassword(user.id, next);
  return { ok: "Dein Passwort wurde geändert." };
}

export async function deleteDataAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Bitte melde dich an." };
  if (form.get("confirm") !== "on") return { error: "Bitte bestätige die Löschung." };
  const n = await deleteUserData(user.id);
  return { ok: `${n} Analyse(n) mit allen Eingaben und Berichten wurden gelöscht.` };
}

export async function deleteAccountAction(_: FormState, form: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Bitte melde dich an." };
  if (!(await verifyPassword(String(form.get("password") ?? ""), user.passwordHash))) return { error: "Das Passwort ist falsch." };
  await endSession();
  await deleteAccount(user.id);
  redirect("/?konto=geloescht");
}
