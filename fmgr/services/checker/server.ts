/** Eigener Prozess für Abrufe fremder Seiten. Kennt weder Datenbank noch Zugangsdaten der Website. Protokolliert keine Adressen. */
import http from "node:http";
import { timingSafeEqual } from "node:crypto";
import { runCheck } from "./check";
import type { CheckEvent } from "../../src/lib/check/types";

const TOKEN = process.env.CHECKER_TOKEN ?? "";
const PORT = Number(process.env.CHECKER_PORT ?? 4100);
const HOST = process.env.CHECKER_HOST ?? "127.0.0.1";
if (TOKEN.length < 24) { console.error("CHECKER_TOKEN fehlt oder ist kürzer als 24 Zeichen."); process.exit(1); }

const WINDOW = 10 * 60_000, PER_CLIENT = Number(process.env.CHECKER_PER_CLIENT ?? 10), PARALLEL = 4;
const seen = new Map<string, number[]>();
let running = 0;
function limited(key: string): boolean {
  const now = Date.now(), list = (seen.get(key) ?? []).filter((t) => now - t < WINDOW);
  if (list.length >= PER_CLIENT) return true;
  list.push(now); seen.set(key, list);
  if (seen.size > 5000) for (const [k, v] of seen) if (v.every((t) => now - t >= WINDOW)) seen.delete(k);
  return false;
}
const tokenOk = (h?: string) => { const a = Buffer.from(h ?? ""), b = Buffer.from(TOKEN); return a.length === b.length && timingSafeEqual(a, b); };

const server = http.createServer(async (req, res) => {
  if (req.url === "/health") { res.end("ok"); return; }
  if (req.method !== "POST" || req.url !== "/check" || !tokenOk(req.headers["x-checker-token"] as string)) { res.writeHead(404).end(); return; }
  let body = "";
  for await (const c of req) { body += c; if (body.length > 4000) { res.writeHead(413).end(); return; } }
  res.writeHead(200, { "content-type": "application/x-ndjson", "cache-control": "no-store" });
  const emit = (e: CheckEvent) => res.write(JSON.stringify(e) + "\n");
  let url = "";
  try { url = String(JSON.parse(body).url ?? ""); } catch { /* bleibt leer */ }
  if (running >= PARALLEL || limited(String(req.headers["x-client"] ?? "ohne"))) { emit({ type: "fehler", code: "limit" }); res.end(); return; }
  running++;
  try { await runCheck(url, emit); } finally { running--; res.end(); }
});
server.requestTimeout = 20_000;
server.listen(PORT, HOST, () => console.log(`Abrufdienst bereit auf ${HOST}:${PORT}`));
