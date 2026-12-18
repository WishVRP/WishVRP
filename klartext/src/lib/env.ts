import "server-only";

/**
 * Zentrale, lazy ausgewertete Konfiguration. Wird erst zur Laufzeit gelesen,
 * damit `next build` ohne Geheimnisse funktioniert.
 */
function read(name: string, fallback?: string): string | undefined {
  const v = process.env[name];
  return v === undefined || v === "" ? fallback : v;
}

export const env = {
  get appUrl() {
    return (read("APP_URL", "http://localhost:3000") as string).replace(/\/$/, "");
  },
  get isProduction() {
    return process.env.NODE_ENV === "production";
  },
  /** Testmodus: erlaubt Mock-KI und Mock-Zahlung; wird auf jeder Seite sichtbar angezeigt. */
  get testMode() {
    return read("KLARTEXT_TEST_MODE") === "1";
  },
  get databaseUrl() {
    return read("DATABASE_URL", "pglite:./.data/pglite") as string;
  },
  get encryptionKey() {
    return read("ENCRYPTION_KEY");
  },
  get aiProvider(): "anthropic" | "mock" {
    const p = read("AI_PROVIDER", "anthropic");
    if (p === "mock") {
      if (env.isProduction && !env.testMode) throw new Error("AI_PROVIDER=mock ist in Produktion nur mit KLARTEXT_TEST_MODE=1 erlaubt.");
      return "mock";
    }
    return "anthropic";
  },
  get anthropicKey() {
    return read("ANTHROPIC_API_KEY");
  },
  get aiTimeoutMs() {
    return Number(read("AI_TIMEOUT_MS", "120000"));
  },
  get paymentProvider(): "stripe" | "mock" {
    const p = read("PAYMENT_PROVIDER", "stripe");
    if (p === "mock") {
      if (env.isProduction && !env.testMode) throw new Error("PAYMENT_PROVIDER=mock ist in Produktion nur mit KLARTEXT_TEST_MODE=1 erlaubt.");
      return "mock";
    }
    return "stripe";
  },
  get stripeSecretKey() {
    return read("STRIPE_SECRET_KEY");
  },
  get stripeWebhookSecret() {
    return read("STRIPE_WEBHOOK_SECRET");
  },
  get smtpUrl() {
    return read("SMTP_URL");
  },
  get mailFrom() {
    return read("MAIL_FROM", "KLARTEXT <hallo@example.com>") as string;
  },
  get cronSecret() {
    return read("CRON_SECRET");
  },
};
