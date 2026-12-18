import { vi } from "vitest";

process.env.DATABASE_URL = "pglite:memory";
process.env.AI_PROVIDER = "mock";
process.env.PAYMENT_PROVIDER = "mock";
process.env.APP_URL = "http://localhost:3000";
process.env.ENCRYPTION_KEY = Buffer.alloc(32, 7).toString("base64");

// next/headers & next/navigation werden in Unit-Tests nicht benötigt
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined, set: () => {}, delete: () => {} }), headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT:${url}`);
  },
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
}));
