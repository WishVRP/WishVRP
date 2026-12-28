// Eigene Testumgebung: frische Datenbank, gebauter Stand auf Port 3100, Abrufdienst nur für zwei lokale Testseiten. Berührt die Entwicklungsdaten nicht.
import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import { randomBytes } from "node:crypto";
import pg from "pg";
if (!fs.existsSync(".next/standalone/server.js")) { console.error("Bitte zuerst: npm run build"); process.exit(1); }
const base = process.env.E2E_DATABASE_URL ?? "postgres://fmgr:fmgr@127.0.0.1:5432/fmgr_test";
if (!/_test$/.test(base)) throw new Error("Nur gegen eine Testdatenbank ausführen.");
const pool = new pg.Pool({ connectionString: base });
await pool.query("drop schema if exists public cascade"); await pool.query("create schema public"); await pool.end();
const token = randomBytes(24).toString("hex");
const env = { PATH: process.env.PATH, HOME: process.env.HOME, SITE_MODE: "lokal", SITE_URL: "http://localhost:3100", DATABASE_URL: base, AUTH_SECRET: randomBytes(32).toString("hex"), MAIL_TRANSPORT: "datei", CHECKER_ENABLED: "true", CHECKER_URL: "http://127.0.0.1:4199", CHECKER_TOKEN: token, NEXT_TELEMETRY_DISABLED: "1" };
const run = (...a) => { const r = spawnSync("node", ["--conditions=react-server", "--import", "tsx", ...a], { env, encoding: "utf8" }); if (r.status) throw new Error(r.stderr); return r.stdout; };
run("scripts/migrate.ts");
fs.mkdirSync("test-results", { recursive: true });
fs.writeFileSync("test-results/admin-link.txt", run("scripts/admin.ts", "admin@fmgr.example").match(/http\S+/)[0]);

const seite = `<!doctype html><html><head><title>Willkommen</title></head><body><h1>Dachreparatur in Musterstadt</h1><p>${"Wir reparieren Dächer und beantworten Fragen. ".repeat(40)}</p><img src="/dach.jpg"><a href="/kontakt">hier</a><a href="/impressum">Impressum</a></body></html>`;
const js = `<!doctype html><html lang="de"><head><title>Dachreparatur | Musterdach</title></head><body><div id="root"></div><script src="/app.js"></script></body></html>`;
http.createServer((q, r) => {
  const host = q.headers.host?.split(":")[0];
  if (q.url === "/robots.txt") return host === "zu.fmgr" ? r.end("User-agent: *\nDisallow: /") : r.writeHead(404).end();
  if (q.url === "/fehler") return r.writeHead(500).end();
  setTimeout(() => r.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(host === "js.fmgr" ? js : seite), 250);
}).listen(4198, "127.0.0.1");

fs.cpSync(".next/static", ".next/standalone/.next/static", { recursive: true });
fs.cpSync("public", ".next/standalone/public", { recursive: true });
const at = "127.0.0.1:4198";
const kids = [
  spawn("node", ["--import", "tsx", "services/checker/server.ts"], { stdio: "inherit", env: { PATH: env.PATH, NODE_ENV: "test", CHECKER_PORT: "4199", CHECKER_TOKEN: token, CHECKER_PER_CLIENT: "50", CHECKER_TEST_MAP: JSON.stringify({ "gut.fmgr": at, "js.fmgr": at, "zu.fmgr": at }) } }),
  spawn("node", [".next/standalone/server.js"], { stdio: "inherit", env: { ...env, NODE_ENV: "production", PORT: "3100", HOSTNAME: "127.0.0.1" } }),
];
const stop = () => { kids.forEach((k) => k.kill("SIGTERM")); process.exit(0); };
process.on("SIGTERM", stop); process.on("SIGINT", stop);
