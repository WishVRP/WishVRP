import { expect, test } from "@playwright/test";

test("Mobile: Menü, kein horizontales Scrollen, Wizard bedienbar", async ({ page }) => {
  for (const path of ["/", "/analysen/", "/analysen/personality-discovery/", "/faq/", "/leben/ziele-finden/", "/ratgeber/", "/ratgeber/kurze-nachrichten-was-bedeuten-sie/"]) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `horizontaler Überlauf auf ${path}`).toBeLessThanOrEqual(1);
  }
  await page.goto("/");
  await page.getByRole("button", { name: "Menü öffnen" }).click();
  await page.locator("#mobile-nav").getByRole("link", { name: "FAQ" }).click();
  await expect(page).toHaveURL(/\/faq\/$/);

  await page.goto("/analysen/personality-discovery/");
  const scale = page.getByRole("radio", { name: "3 von 5" }).first();
  await scale.check({ force: true });
  await expect(page.getByText("Schritt 1 von")).toBeVisible();
});
