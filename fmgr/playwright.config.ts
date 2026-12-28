import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  workers: process.env.CI ? 2 : 4,
  timeout: 45_000,
  reporter: [["list"]],
  use: { baseURL: "http://localhost:3100", locale: "de-DE", ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 }, actionTimeout: 8000, navigationTimeout: 15_000 },
  webServer: { command: "node tests/e2e/umgebung.mjs", url: "http://localhost:3100/robots.txt", timeout: 60_000, reuseExistingServer: false, gracefulShutdown: { signal: "SIGTERM", timeout: 5000 } },
});
