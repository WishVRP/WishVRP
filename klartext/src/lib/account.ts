import "server-only";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";

/** Löscht alle Analysen (Eingaben, Vorschauen, Berichte) eines Kontos. Das Konto bleibt bestehen. */
export async function deleteUserData(userId: string) {
  const db = await getDb();
  const rows = await db.delete(schema.analyses).where(eq(schema.analyses.userId, userId)).returning({ id: schema.analyses.id });
  return rows.length;
}

/**
 * Löscht das Konto vollständig. Analysen und Sitzungen werden per Fremdschlüssel gelöscht;
 * Bestellungen bleiben ohne Personenbezug als Buchungsbeleg erhalten (gesetzliche Aufbewahrung).
 */
export async function deleteAccount(userId: string) {
  const db = await getDb();
  await db.update(schema.orders).set({ email: null, userId: null, creditCodeEncrypted: null }).where(eq(schema.orders.userId, userId));
  await db.delete(schema.users).where(eq(schema.users.id, userId));
}
