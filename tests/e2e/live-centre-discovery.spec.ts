import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";

const SCREENSHOT_DIR =
  process.env.MARG_SCREENSHOT_DIR ||
  path.join(process.cwd(), "test-results", "verification-screenshots");
const LIVE_LOG_DIR =
  process.env.MARG_LIVE_LOG_DIR || path.join(process.cwd(), "test-results", "live-discovery");

test.describe("MARG Live On-Demand Public Training Centre Discovery Acceptance", () => {
  test("Live Etawah UP, Kanpur Nagar UP, cache hit, location switch to Phagwara Punjab, and updated /courses layout", async ({
    page,
  }) => {
    test.setTimeout(180_000);
    fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
    fs.mkdirSync(LIVE_LOG_DIR, { recursive: true });

    // 1. Open /training-centres — verify discovery NEVER runs automatically on page load
    let discoverRequestCount = 0;
    const capturedDiscoveries: Array<{
      label: string;
      status: number;
      body: unknown;
    }> = [];

    page.on("response", async (res) => {
      if (res.url().includes("/api/centres/discover") && res.request().method() === "POST") {
        discoverRequestCount += 1;
        const body = await res.json().catch(() => null);
        capturedDiscoveries.push({
          label: `discover_${discoverRequestCount}`,
          status: res.status(),
          body,
        });
      }
    });

    await page.goto("/training-centres");
    await expect(page.getByText(/PREFERRED LOCATION REQUIRED/i)).toBeVisible({ timeout: 15_000 });
    expect(discoverRequestCount).toBe(0);

    // =========================================================================
    // LIVE CASE A: Etawah, Uttar Pradesh
    // =========================================================================
    await page.getByLabel("Preferred city or district").fill("Etawah");
    await page.getByLabel("State or Union Territory").selectOption("Uttar Pradesh");
    await page.getByRole("button", { name: "Search Centres" }).click();

    await expect(page.getByTestId("search-location-summary")).toContainText(
      "Etawah, Uttar Pradesh",
      { timeout: 15_000 },
    );
    await expect(page.getByTestId("no-individual-centres")).toBeVisible();
    await expect(page.getByTestId("district-aggregate-section")).toContainText("Etawah");
    await expect(page.getByTestId("district-aggregate-section")).toContainText("20");
    await expect(page.getByText("PMKK SBS Nagar")).toHaveCount(0);
    // Discovery STILL must not have auto-triggered!
    expect(discoverRequestCount).toBe(0);

    // Trigger manual on-demand public discovery for Etawah
    const discoverBtn = page.getByTestId("explore-public-listings-btn");
    await expect(discoverBtn).toBeVisible();
    await expect(discoverBtn).toContainText("Explore additional public listings");
    await discoverBtn.click();

    // Wait for live grounded search + URL inspection + verification response
    await expect(
      page
        .getByTestId("discovery-results-container")
        .or(page.getByTestId("public-discovery-section").getByRole("alert")),
    ).toBeVisible({ timeout: 75_000 });
    expect(discoverRequestCount).toBe(1);

    // Verify zero Punjab records leaked into Etawah results
    await expect(page.getByText("PMKK SBS Nagar")).toHaveCount(0);
    await expect(page.getByText("PMKK JITM KAPURTHALA")).toHaveCount(0);
    await expect(page.getByText("619 reported PMKVY")).toHaveCount(0);
    // District aggregate MUST remain separate and visible!
    await expect(page.getByTestId("district-aggregate-section")).toContainText("20");

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "live-discovery-etawah-up.png"),
      fullPage: true,
    });

    // Verify cache hit on second click for Etawah (only if first call returned HTTP 200)
    const firstEtawah = capturedDiscoveries[0];
    if (firstEtawah?.status === 200) {
      await page.getByTestId("explore-public-listings-btn").click();
      await expect(page.getByText("Cached · 24h")).toBeVisible({ timeout: 15_000 });
      expect(discoverRequestCount).toBe(2);
    }

    // =========================================================================
    // LIVE CASE B: Change location to Kanpur Nagar, Uttar Pradesh
    // Previous Etawah discovery results MUST clear immediately!
    // =========================================================================
    await page.getByLabel("Preferred city or district").fill("Kanpur Nagar");
    await page.getByLabel("State or Union Territory").selectOption("Uttar Pradesh");
    await page.getByRole("button", { name: "Search Centres" }).click();

    await expect(page.getByTestId("search-location-summary")).toContainText(
      "Kanpur Nagar, Uttar Pradesh",
      { timeout: 15_000 },
    );
    await expect(page.getByTestId("discovery-results-container")).toHaveCount(0);
    await expect(page.getByTestId("district-aggregate-section")).toContainText("Kanpur Nagar");
    await expect(page.getByTestId("district-aggregate-section")).toContainText("59");

    // Trigger manual on-demand public discovery for Kanpur Nagar
    const beforeKanpurCount = discoverRequestCount;
    await page.getByTestId("explore-public-listings-btn").click();

    await expect(
      page
        .getByTestId("discovery-results-container")
        .or(page.getByTestId("public-discovery-section").getByRole("alert")),
    ).toBeVisible({ timeout: 75_000 });
    expect(discoverRequestCount).toBe(beforeKanpurCount + 1);

    // Zero Punjab records!
    await expect(page.getByText("PMKK SBS Nagar")).toHaveCount(0);
    await expect(page.getByText("PMKK JITM KAPURTHALA")).toHaveCount(0);
    await expect(page.getByText("619 reported PMKVY")).toHaveCount(0);
    // District aggregate MUST remain separate!
    await expect(page.getByTestId("district-aggregate-section")).toContainText("59");

    await page.screenshot({
      path: path.join(SCREENSHOT_DIR, "live-discovery-kanpur-nagar-up.png"),
      fullPage: true,
    });

    // =========================================================================
    // CASE C: Switch to known Punjab location (Phagwara, Punjab)
    // Verify Kanpur discovery results clear & existing local directory works!
    // =========================================================================
    await page.getByLabel("Preferred city or district").fill("Phagwara");
    await page.getByLabel("State or Union Territory").selectOption("Punjab");
    await page.getByRole("button", { name: "Search Centres" }).click();

    await expect(page.getByTestId("discovery-results-container")).toHaveCount(0);
    await expect(page.getByTestId("individual-centres-list")).toContainText(
      "PMKK JITM KAPURTHALA",
      { timeout: 15_000 },
    );

    // Persist actual captured live responses so we can report real provider citations accurately
    fs.writeFileSync(
      path.join(LIVE_LOG_DIR, "live-discovery-results.json"),
      JSON.stringify(capturedDiscoveries, null, 2),
      "utf8",
    );
  });
});
