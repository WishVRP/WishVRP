import "./_env";
import { eq } from "drizzle-orm";
import { getDb, schema } from "../src/db";
import { createUser, findUserByEmail, passwordProblem } from "../src/lib/users";

// Aufruf: npm run admin:create -- admin@example.com 'sicheres-passwort'
const [email, password] = process.argv.slice(2);
if (!email || !password) {
  console.error("Aufruf: npm run admin:create -- <email> <passwort>");
  process.exit(1);
}
const problem = passwordProblem(password);
if (problem) {
  console.error(problem);
  process.exit(1);
}
const existing = await findUserByEmail(email);
if (existing) {
  const db = await getDb();
  await db.update(schema.users).set({ role: "admin" }).where(eq(schema.users.id, existing.id));
  console.log(`Bestehendes Konto ${existing.email} ist jetzt Administrator.`);
} else {
  const u = await createUser(email, password, "admin");
  console.log(`Administrator ${u.email} angelegt.`);
}
process.exit(0);
