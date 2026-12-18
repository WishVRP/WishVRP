import { defineConfig, devices } from "@playwright/test";

const PORT = 3100;
const env = "APP_URL=http://localhost:3100 DATABASE_URL=pglite:./.data/e2e AI_PROVIDER=mock PAYMENT_PROVIDER=mock KLARTEXT_TEST_MODE=1";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "off",
    // Vorinstallierter Chromium (optional über PW_CHROMIUM überschreibbar)
    launchOptions: process.env.PW_CHROMIUM !== "" ? { executablePath: process.env.PW_CHROMIUM ?? "/opt/pw-browsers/chromium" } : {},
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] }, testIgnore: /mobile\.spec\.ts/ },
    { name: "mobile", use: { ...devices["Pixel 7"] }, testMatch: /mobile\.spec\.ts/ },
  ],
  webServer: {
    // Frische Test-Datenbank + Admin-Konto, dann Produktions-Build im Testmodus starten (vorher: npm run build)
    command: `rm -rf .data/e2e && ${env} npx tsx --conditions=react-server scripts/create-admin.ts admin@klartext.test admin-passwort-123 && ${env} npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/`,
    timeout: 120_000,
    reuseExistingServer: false,
  },
});
