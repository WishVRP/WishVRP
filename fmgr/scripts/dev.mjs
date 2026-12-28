// Startet Website und Abrufdienst zusammen. Strg+C beendet beide.
import { spawn } from "node:child_process";
import fs from "node:fs";
if (!fs.existsSync(".env.local")) { console.error("Bitte zuerst: npm run setup"); process.exit(1); }
const kids = [["npm", ["run", "--silent", "checker"]], ["npx", ["next", "dev", "-p", process.env.PORT ?? "3000"]]].map(([c, a]) => spawn(c, a, { stdio: "inherit" }));
const stop = () => kids.forEach((k) => k.kill("SIGTERM"));
process.on("SIGINT", stop); process.on("SIGTERM", stop);
kids.forEach((k) => k.on("exit", (code) => { stop(); process.exitCode = code ?? 0; }));
