import "server-only";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import type { User } from "@/db/schema";
import { hashPassword } from "@/lib/crypto";

/** Benutzerverwaltung ohne Next.js-Abhängigkeiten (auch für CLI-Skripte nutzbar). */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254;
}

export function passwordProblem(pw: string): string | null {
  if (pw.length < 10) return "Das Passwort muss mindestens 10 Zeichen lang sein.";
  if (pw.length > 200) return "Das Passwort ist zu lang.";
  return null;
}

export async function createUser(email: string, password: string, role: "user" | "admin" = "user"): Promise<User> {
  const db = await getDb();
  const [user] = await db
    .insert(schema.users)
    .values({ email: normalizeEmail(email), passwordHash: await hashPassword(password), role })
    .returning();
  return user;
}

export async function findUserByEmail(email: string) {
  const db = await getDb();
  const [u] = await db.select().from(schema.users).where(eq(schema.users.email, normalizeEmail(email)));
  return u ?? null;
}

