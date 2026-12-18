import { NextResponse } from "next/server";
import { env } from "@/lib/env";
import { runCleanup } from "@/lib/cleanup";
import { safeEqual } from "@/lib/crypto";

/** Täglicher Aufruf (z. B. Vercel Cron) mit Header Authorization: Bearer {CRON_SECRET} */
export async function GET(req: Request) {
  const secret = env.cronSecret;
  const auth = req.headers.get("authorization") ?? "";
  if (!secret || !safeEqual(auth, `Bearer ${secret}`)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await runCleanup());
}
