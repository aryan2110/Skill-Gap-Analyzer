import { expect, test } from "@playwright/test";

test.describe("Skill Gap Analyzer E2E Smoke", () => {
  test("landing page, dashboard navigation, and analyze wizard render cleanly", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /Understand your skill gaps/i })).toBeVisible();
    await expect(page.getByRole("link", { name: /Get started/i }).first()).toBeVisible();

    await page.getByRole("link", { name: /Get started/i }).first().click();
    await expect(page).toHaveURL(/\/app/);
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();

    await page.goto("/app/analyze");
    await expect(page.getByRole("heading", { name: /New Skill-Gap Analysis/i })).toBeVisible();
    await expect(page.getByText("Step 1: Upload Resume or Enter Manually")).toBeVisible();

    await page.goto("/app/privacy");
    await expect(page.getByRole("heading", { name: /Privacy, Settings & Help/i })).toBeVisible();
  });
});
