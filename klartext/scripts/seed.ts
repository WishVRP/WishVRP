import "./_env";
import { getDb } from "../src/db";
import { seed } from "../src/db/seed";

const result = await seed(await getDb());
console.log("Seed:", result);
process.exit(0);
