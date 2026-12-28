import dns from "node:dns/promises";
import type { LookupFunction } from "node:net";
import ipaddr from "ipaddr.js";
import type { CheckErrorCode } from "../../src/lib/check/types";

export class CheckError extends Error {
  constructor(public code: CheckErrorCode, public httpStatus?: number) { super(code); }
}

/** Nur Testlauf: ordnet erfundene Namen dem lokalen Testserver zu. In jeder anderen Umgebung leer. */
const testMap: Record<string, string> = process.env.NODE_ENV === "test" && process.env.CHECKER_TEST_MAP ? JSON.parse(process.env.CHECKER_TEST_MAP) : {};
export const testTarget = (host: string) => testMap[host];

/** Öffentliche Unicast-Adresse? Private, lokale, Link-Local-, Übergangs- und reservierte Netze fallen heraus. */
export function isPublicIp(ip: string): boolean {
  try {
    const a = ipaddr.process(ip);
    return a.range() === "unicast";
  } catch { return false; }
}

const BLOCKED = /(^|\.)(localhost|local|internal|intranet|lan|home|corp|private|arpa|onion|test|invalid|example)$/i;

/** Prüft eine Adresse vor jedem Abruf und nach jeder Weiterleitung. */
export function parseTarget(input: string): URL {
  let raw = input.trim();
  if (!raw || raw.length > 2000 || /[\s\u0000-\u001f\\]/.test(raw)) throw new CheckError("eingabe");
  if (!/^[a-z][a-z0-9+.-]*:/i.test(raw) || /^[^/:]+:\d+/.test(raw)) raw = `https://${raw}`;
  let u: URL;
  try { u = new URL(raw); } catch { throw new CheckError("eingabe"); }
  if (u.protocol !== "https:" && u.protocol !== "http:") throw new CheckError("ziel");
  if (u.username || u.password) throw new CheckError("ziel");
  if (u.port) throw new CheckError("ziel");
  const host = u.hostname.replace(/\.$/, "");
  if (testTarget(host)) { u.hash = ""; return u; }
  if (ipaddr.isValid(host.replace(/^\[|\]$/g, ""))) throw new CheckError("ziel");
  if (!host.includes(".") || BLOCKED.test(host)) throw new CheckError("ziel");
  u.hash = "";
  return u;
}

type Resolver = (host: string) => Promise<{ address: string; family: number }[]>;
export const systemResolver: Resolver = (host) => dns.lookup(host, { all: true, verbatim: true });

/** Löst auf und verlangt, dass ALLE Adressen öffentlich sind. */
export async function resolvePublic(host: string, resolver: Resolver = systemResolver) {
  let list: { address: string; family: number }[];
  try { list = await resolver(host); } catch { throw new CheckError("dns"); }
  if (!list.length) throw new CheckError("dns");
  if (!list.every((a) => isPublicIp(a.address))) throw new CheckError("ziel");
  return list;
}

/** Wird beim Verbindungsaufbau selbst aufgerufen: geprüfte und verbundene Adresse sind dieselbe (kein DNS-Rebinding). */
export function pinnedLookup(resolver: Resolver = systemResolver): LookupFunction {
  return (host, opts, cb) => {
    const mapped = testTarget(host);
    const run = mapped ? Promise.resolve([{ address: mapped.split(":")[0], family: 4 }]) : resolvePublic(host, resolver);
    run.then(
      (list) => (opts.all ? cb(null, list) : cb(null, list[0].address, list[0].family)),
      (e: Error) => cb(e as NodeJS.ErrnoException, "", 4),
    );
  };
}
