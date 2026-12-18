import "./_env";
import { getDb } from "../src/db";

// PGlite migriert beim Verbinden; für PostgreSQL wird der Migrator explizit ausgeführt.
const url = process.env.DATABASE_URL ?? "";
if (url.startsWith("postgres")) {
  const postgres = (await import("postgres")).default;
  const { drizzle } = await import("drizzle-orm/postgres-js");
  const { migrate } = await import("drizzle-orm/postgres-js/migrator");
  const client = postgres(url, { max: 1 });
  await migrate(drizzle(client), { migrationsFolder: "drizzle" });
  await client.end();
} else {
  await getDb();
}
console.log("Migrationen ausgeführt.");
process.exit(0);
