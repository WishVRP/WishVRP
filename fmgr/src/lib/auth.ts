import "server-only";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { twoFactor } from "better-auth/plugins";
import { site } from "@/config/site";
import { pool } from "./db";
import { sendMail } from "./mail";
import { vorlagen } from "./vorlagen";

/** Anmeldung mit better-auth. Keine offene Registrierung: Konten entstehen nur über Einladungen. */
export const auth = betterAuth({
  appName: "FMGR",
  baseURL: site.url,
  secret: process.env.AUTH_SECRET || undefined,
  database: pool,
  telemetry: { enabled: false },
  emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 12, maxPasswordLength: 128, resetPasswordTokenExpiresIn: 3600, revokeSessionsOnPasswordReset: true, sendResetPassword: async ({ user, token }) => { await sendMail({ to: user.email, ...vorlagen.passwort({ url: `${site.url}/passwort/${token}/` }) }); } },
  verification: { storeIdentifier: "hashed" },
  user: { additionalFields: { role: { type: "string", required: true, defaultValue: "kunde", input: false } }, changeEmail: { enabled: false }, deleteUser: { enabled: false } },
  session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },
  rateLimit: { enabled: true, storage: "database", window: 60, max: 60, customRules: { "/sign-in/email": { window: 300, max: 6 }, "/two-factor/*": { window: 300, max: 8 }, "/request-password-reset": { window: 900, max: 3 }, "/reset-password": { window: 900, max: 8 } } },
  advanced: { skipTrailingSlashes: true, useSecureCookies: site.url.startsWith("https://"), defaultCookieAttributes: { httpOnly: true, sameSite: "lax" }, ipAddress: { ipAddressHeaders: ["x-real-ip"] } },
  plugins: [twoFactor({ issuer: "FMGR" }), nextCookies()],
});
