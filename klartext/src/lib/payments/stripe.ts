import "server-only";
import Stripe from "stripe";
import { env } from "@/lib/env";

let instance: Stripe | null = null;

export function stripe(): Stripe {
  const key = env.stripeSecretKey;
  if (!key) throw new Error("STRIPE_SECRET_KEY ist nicht gesetzt.");
  if (!env.isProduction && key.startsWith("sk_live_")) throw new Error("Live-Schlüssel außerhalb der Produktion sind gesperrt.");
  instance ??= new Stripe(key, { maxNetworkRetries: 2, timeout: 20000, appInfo: { name: "KLARTEXT" } });
  return instance;
}
