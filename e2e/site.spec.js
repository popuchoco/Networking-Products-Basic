import { expect, test } from "@playwright/test";

test("device tabs update the selected device panel", async ({ page }) => {
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/");
  const switchTab = page.getByRole("tab", { name: /交換器 Switch/ });
  await switchTab.click();

  await expect(switchTab).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#device-title")).toHaveText("交換器 Switch");
  expect(pageErrors).toEqual([]);
});

test("Frame Relay field selection and congestion state stay in sync", async ({ page }) => {
  await page.goto("/#frame-relay");
  await page.locator('[data-relay-bit="fecn"]').click();
  await expect(page.locator("#relay-bit-detail")).toContainText("FECN");

  await page.locator("#relay-congestion").click();
  await expect(page.locator("#relay-diagram .relay-fecn-chip")).toBeVisible();
  await expect(
    page.locator('#relay-frame-fields [data-relay-field="fecn"]'),
  ).toHaveText("FECN 1");

  await page.locator("#relay-tab-branch-c").click();
  await expect(page.locator("#relay-local-dlci")).toHaveText("201");
  await expect(page.locator("#relay-remote-dlci")).toHaveText("620");
});

test("switching PVC cancels an in-flight Frame Relay animation", async ({ page }) => {
  await page.goto("/#frame-relay");
  await page.locator("#relay-send").click();
  await page.locator("#relay-tab-branch-c").click();

  await expect(page.locator("#relay-status")).toContainText("PVC 已切換");
  await page.waitForTimeout(2_100);
  await expect(page.locator("#relay-status")).toContainText("PVC 已切換");
  await expect(page.locator("#relay-status")).not.toContainText("Frame 已送達");
});

test("Frame Relay keeps its mobile diagram and layout inside 375 px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/#frame-relay");

  await expect(page.locator("#relay-diagram")).toHaveAttribute("viewBox", "0 0 360 410");
  await page.locator("#relay-tab-branch-c").click();
  await expect(page.locator("#relay-local-dlci")).toHaveText("201");
  const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(pageWidth).toBeLessThanOrEqual(375);
});

test("MQTT packet walk advances and highlights rows for the current step", async ({ page }) => {
  await page.goto("/#mqtt");
  await page.locator("#mqtt-next").click();

  await expect(page.locator("#mqtt-step-label")).toHaveText("步驟 2 / 6");
  await expect(page.locator("#mqtt-status")).toContainText("未標記 Ethernet Frame");
  await expect(page.locator("#mqtt-packet-rows tr.is-current")).toHaveCount(2);
});
