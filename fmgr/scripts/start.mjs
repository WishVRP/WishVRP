// Startet den gebauten Stand (npm run build) wie im Betrieb: Website als eigenständiger Server plus Abrufdienst.
import { spawn } from "node:child_process";
import fs from "node:fs";
if (!fs.existsSync(".next/standalone/server.js")) { console.error("Bitte zuerst: npm run build"); process.exit(1); }
fs.cpSync(".next/static", ".next/standalone/.next/static", { recursive: true });
fs.cpSync("public", ".next/standalone/public", { recursive: true });
if (fs.existsSync(".env.local")) process.loadEnvFile(".env.local");
const env = { ...process.env, PORT: process.env.PORT ?? "3000", HOSTNAME: process.env.HOSTNAME_BIND ?? "127.0.0.1" };
const kids = [spawn("node", [".next/standalone/server.js"], { stdio: "inherit", env })];
if (process.env.CHECKER_ENABLED === "true" && !process.env.OHNE_CHECKER) kids.push(spawn("node", ["--import", "tsx", "services/checker/server.ts"], { stdio: "inherit", env: { PATH: process.env.PATH, CHECKER_TOKEN: process.env.CHECKER_TOKEN, ...(process.env.CHECKER_PORT && { CHECKER_PORT: process.env.CHECKER_PORT }) } }));
const stop = () => kids.forEach((k) => k.kill("SIGTERM"));
process.on("SIGINT", stop); process.on("SIGTERM", stop);
kids.forEach((k) => k.on("exit", (code) => { stop(); process.exitCode = code ?? 0; }));
