import { expect, test, type Page } from "@playwright/test";

// Saves the README pictures to docs/. Run with: SCREENSHOTS=1 npx playwright test screenshots
test.skip(!process.env.SCREENSHOTS, "only when SCREENSHOTS=1");

const signInDemo = async (page: Page) => {
  await page.goto("/login");
  await page.getByRole("button", { name: /Try the demo account/ }).click();
  await expect(page.getByRole("article").first()).toBeVisible();
};
const theme = (page: Page, t: "light" | "dark") => page.addInitScript((v) => localStorage.setItem("theme", v), t);
const settle = async (page: Page) => {
  await page.waitForLoadState("networkidle");
  await page.locator("[data-sonner-toast]").evaluateAll((toasts) => toasts.forEach((t) => t.remove()));
};

for (const t of ["light", "dark"] as const) {
  test(`desktop ${t}`, async ({ page }) => {
    await theme(page, t);
    await page.setViewportSize({ width: 1360, height: 860 });
    await page.goto("/login");
    await settle(page);
    await page.screenshot({ path: `docs/login-${t}.png` });
    await signInDemo(page);
    await settle(page);
    await page.screenshot({ path: `docs/feed-${t}.png` });
    await page.getByRole("article").first().getByRole("link", { name: /comments$/ }).click();
    await expect(page).toHaveURL(/\/p\//);
    await settle(page);
    await page.screenshot({ path: `docs/post-${t}.png` });
    await page.goto("/u/aisha");
    await settle(page);
    await page.screenshot({ path: `docs/profile-${t}.png` });
    await page.goto("/notifications");
    await settle(page);
    await page.screenshot({ path: `docs/notifications-${t}.png` });
  });

  test(`mobile ${t}`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await theme(page, t);
    await signInDemo(page);
    await settle(page);
    await page.screenshot({ path: `docs/mobile-feed-${t}.png` });
    await ctx.close();
  });
}
