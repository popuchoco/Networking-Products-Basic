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

test("glossary search, category filters, and page index navigate correctly", async ({ page }) => {
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/glossary.html");
  await expect(page.getByRole("heading", { name: "專業名詞表", level: 1 })).toBeVisible();
  await expect(page.locator("#glossary-total")).not.toHaveText("—");
  await expect(page.locator("#page-index-groups .page-index-link")).toHaveCount(11);

  await page.getByLabel("搜尋名詞").fill("VLAN Hopping");
  await expect(page.locator("#glossary-result-count")).toContainText("顯示 1 /");
  await expect(page.locator("#term-vlan-hopping")).toBeVisible();

  await page.locator("#glossary-clear").click();
  await page.getByRole("button", { name: /效能與診斷/ }).click();
  await page.getByLabel("搜尋名詞").fill("掉包");
  await expect(page.locator("#term-packet-loss")).toBeVisible();
  await expect(page.locator("#term-bandwidth")).toHaveCount(0);

  await page.getByRole("link", { name: /Routing 路由/ }).click();
  await expect(page).toHaveURL(/index\.html#routing$/);
  expect(pageErrors).toEqual([]);
});

test("glossary supports dark mode and stays within a 375 px viewport", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/glossary.html");
  const navToggle = page.locator("#nav-toggle");
  await navToggle.click();
  await expect(navToggle).toHaveAttribute("aria-expanded", "true");
  await expect(page.locator("#primary-nav")).toBeVisible();
  await page.locator("#theme-toggle").click();

  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("#term-hub")).toBeVisible();
  const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(pageWidth).toBeLessThanOrEqual(375);
});
