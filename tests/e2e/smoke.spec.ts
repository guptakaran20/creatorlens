import { test, expect, type Page } from "@playwright/test";

async function login(page: Page) {
  await page.goto("/login");
  await page.getByRole("button", { name: "Enter demo workspace" }).click();
  await page.waitForURL("**/app");
}

test("public 404 status codes", async ({ request }) => {
  for (const p of ["/creators/does-not-exist", "/r/unknown-token"]) {
    expect((await request.get(p)).status(), p).toBe(404);
  }
  expect((await request.get("/r/demo-report-token")).status()).toBe(200);
});

test("demo flow: discover, profile, AI search, campaign board, public report", async ({ page, context }) => {
  await login(page);

  await page.goto("/app/discover");
  await page.getByLabel("Platform").selectOption("youtube");
  await expect(page).toHaveURL(/platform=youtube/);
  const firstProfile = page.locator('a[href^="/app/creators/"]').first();
  await expect(firstProfile).toBeVisible();
  await firstProfile.click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText("Follower growth").first()).toBeVisible();
  const url = page.url();
  expect((await page.request.get(url)).status()).toBe(200);
  expect((await page.request.get("/app/creators/nope")).status()).toBe(404);

  await page.goto("/app/ai");
  await page.getByLabel("Search query").fill("fitness creators in Pune under 2L followers");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page.getByText(/heuristic|rule-based/i).first()).toBeVisible({ timeout: 20_000 });

  await page.goto("/app/campaigns");
  await page.locator('a[href^="/app/campaigns/"]:not([href$="/new"])').first().click();
  await expect(page.getByText("Drag cards between stages")).toBeVisible();

  await page.goto("/r/demo-report-token");
  await expect(page.getByText("Campaign report").first()).toBeVisible();
  const res = await page.goto("/r/bogus-token");
  expect(res?.status()).toBe(404);
  void context;
});

test("mobile screenshots, no horizontal overflow", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 800 } });
  const page = await ctx.newPage();
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  await page.goto("/");
  await page.screenshot({ path: "e2e-screenshots/home-375.png", fullPage: true });
  expect(await overflow(), "/ overflow").toBeLessThanOrEqual(0);
  await login(page);
  await page.goto("/app/discover");
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: "e2e-screenshots/discover-375.png", fullPage: true });
  expect(await overflow(), "/app/discover overflow").toBeLessThanOrEqual(0);
  await ctx.close();
});
