import "server-only";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth } from "./auth";
import { isUuid, one } from "./db";

export async function currentUser() {
  const s = await auth.api.getSession({ headers: await headers() });
  return s ? { id: s.user.id, name: s.user.name, email: s.user.email, role: (s.user as { role?: string }).role ?? "kunde", mfa: !!(s.user as { twoFactorEnabled?: boolean | null }).twoFactorEnabled } : null;
}
/** Interner Bereich: nur Rolle admin und nur mit eingerichtetem zweiten Faktor. In jeder Seite und jeder Aktion aufrufen. */
export async function requireAdmin(allowWithoutMfa = false) {
  const u = await currentUser();
  if (!u) redirect("/anmelden/");
  if (u.role !== "admin") notFound();
  if (!u.mfa && !allowWithoutMfa) redirect("/sicherheit/");
  return u;
}
/** Kundenprojekt: nur Mitglieder. Fremde und unbekannte Projekte sind nicht unterscheidbar. */
export async function requireProject(projectId: string) {
  const u = await currentUser();
  if (!u) redirect("/anmelden/");
  if (!isUuid(projectId) || !(await one("select 1 from project_members where project_id=$1 and user_id=$2", [projectId, u.id]))) notFound();
  return u;
}
