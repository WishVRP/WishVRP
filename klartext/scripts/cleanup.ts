import "./_env";
import { runCleanup } from "../src/lib/cleanup";

console.log(await runCleanup());
process.exit(0);
