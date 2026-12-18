import { after, NextResponse } from "next/server";
import { ensureReport } from "@/lib/analyses/service";
import { env } from "@/lib/env";
import { log } from "@/lib/log";
import { stripe } from "@/lib/payments/stripe";
import { handleStripeEvent } from "@/lib/payments/webhook";

export const maxDuration = 300;

/** Stripe-Webhook. URL im Stripe-Dashboard: {APP_URL}/api/stripe/webhook/ */
export async function POST(req: Request) {
  const secret = env.stripeWebhookSecret;
  if (!secret) return NextResponse.json({ error: "Webhook nicht konfiguriert" }, { status: 500 });
  const signature = req.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Signatur fehlt" }, { status: 400 });

  const payload = await req.text();
  let event;
  try {
    event = await stripe().webhooks.constructEventAsync(payload, signature, secret);
  } catch {
    log.warn("webhook_invalid_signature");
    return NextResponse.json({ error: "Ungültige Signatur" }, { status: 400 });
  }

  try {
    const { analysisIds } = await handleStripeEvent(event);
    // Bericht nach der Antwort erzeugen, damit Stripe nicht in den Timeout läuft
    for (const id of analysisIds) after(() => ensureReport(id));
    return NextResponse.json({ received: true });
  } catch (e) {
    log.error("webhook_failed", { type: event.type, error: String(e) });
    return NextResponse.json({ error: "Verarbeitung fehlgeschlagen" }, { status: 500 });
  }
}
