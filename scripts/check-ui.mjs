// Exercise the built static app on loopback only. Stop at the booking review.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";
import { preview } from "vite";

const cabins = JSON.parse(readFileSync("app/cabins.json", "utf8"));
const units = [...cabins, { id: "chalet", name: "الشاليه", property: "chalet" }];
const cabinsWithoutHighlights = [4, 5, 6, 7, 8, 13];
const maps = {
  resort: "FLmawLadNaa3uYpJ8",
  stay: "i7BhZbfkRLyV68eFA",
  chalet: "np6uD3XvCQTCr4ff7",
};

const server = await preview({
  configFile: "vite.pages.config.ts",
  preview: { host: "127.0.0.1", port: 4174, open: false },
});
const base = new URL(server.resolvedUrls.local[0]);
const errors = [];
let browser;

async function visit(route, width, check) {
  const page = await browser.newPage({
    viewport: { width, height: 844 },
    locale: "ar-SA",
    timezoneId: "Asia/Riyadh",
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(10000);
  await page.route("**/*", (req) => {
    const url = new URL(req.request().url());
    if (url.origin === base.origin && ["GET", "HEAD"].includes(req.request().method())) return req.continue();
    errors.push("Unexpected request " + url);
    return req.abort();
  });
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("response", (res) => {
    if (res.status() >= 400) errors.push(res.status() + " " + res.url());
  });
  try {
    await page.goto(base + "#" + route);
    await check(page, (name) => page.getByRole("button", { name, exact: true }).click());
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
      "Horizontal overflow",
    );
    assert.deepEqual(errors, []);
  } catch (err) {
    console.error("Failed on", page.url(), width, errors);
    throw err;
  } finally {
    await page.close();
  }
}

async function checkSearch(page, click) {
  await page.locator(".home-browse-all").click();
  const filter = (name) =>
    page.locator(".search-destination-filters button").filter({ hasText: name }).click();
  const count = async (n) => {
    await page.waitForFunction((n) => document.querySelectorAll(".stay-card").length === n, n);
    assert.equal(await page.locator("#price-sort").inputValue(), "desc");
  };
  await page.selectOption("#price-sort", "desc");
  await count(units.length);
  const plainCards = page.locator(".stay-card:not(:has(.stay-highlights))");
  const ids = await plainCards.evaluateAll((cards) => cards.map((card) => Number(card.dataset.unitId)));
  assert.deepEqual(
    ids.sort((a, b) => a - b),
    cabinsWithoutHighlights,
  );
  await filter("المنتجع");
  await count(12);
  await page.locator(".result-room-filters button").filter({ hasText: "غرفتان" }).click();
  await count(8);
  await filter("الاستراحة");
  await count(2);
  await click("القسم الثاني");
  await count(1);
  await page.locator('[data-unit-id="21"] .stay-open').click();
  await page.locator(".cabin-title").waitFor();
  await page.goBack();
  await count(1);
  await filter("الشاليه");
  await page.locator('[data-unit-id="chalet"]').waitFor();
  await count(1);
}

async function checkUnit(unit) {
  await visit("cabin/" + unit.id, 390, async (page, click) => {
    const map = page.locator('a[href*="maps.app.goo.gl"]');
    await page.locator(".cabin-title").waitFor();
    assert.equal(await map.count(), 0);
    if (cabinsWithoutHighlights.includes(unit.id)) {
      assert.deepEqual(await page.locator(".stay-amenities li").allTextContents(), [
        "واي فاي مجاني",
        "تلفزيون ذكي",
        "ساوند بار",
      ]);
    } else {
      assert.ok(await page.locator(".stay-amenities .stay-highlights li").count(), unit.name);
    }
    await click("التالي");
    const days = page
      .locator('[data-slot="calendar"] button[data-day]:enabled:not([aria-disabled="true"])')
      .filter({ has: page.locator(".calendar-day-price") });
    await page.locator('[data-slot="calendar"]').waitFor();
    if ((await days.count()) < 3) await click("الشهر التالي");
    await days.nth(1).waitFor();
    const dates = await days.evaluateAll((nodes) =>
      nodes.slice(0, 2).map((n) => n.getAttribute("aria-label")),
    );
    for (const day of dates) await click(day);
    await click("التالي");
    assert.equal(await page.locator(".view-addons .selection-summary h2").innerText(), unit.name);
    if (unit.id === 21) {
      await page.getByRole("checkbox").first().click();
      await click("مراجعة الحجز");
    } else await click("متابعة بدون إضافات");
    assert.equal(await page.locator(".view-review .selection-summary h2").innerText(), unit.name);
    assert.equal(await map.count(), 1);
    assert.equal(new URL(await map.getAttribute("href")).pathname, "/" + maps[unit.property]);
    if (unit.id === 21) {
      const selected = page.locator(".addon-list");
      assert.match(await selected.innerText(), /450/);
      await page.reload();
      assert.match(await selected.innerText(), /450/);
      await page.locator(".review-remove").click();
      await page.locator(".review-panel p[role=status]").filter({ hasText: "دون إضافات" }).waitFor();
    }
  });
}

try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  for (const width of [320, 390, 1440]) await visit("home", width, checkSearch);
  for (let i = 0; i < units.length; i += 3) await Promise.all(units.slice(i, i + 3).map(checkUnit));
  console.log("Passed search, sorting, filters, back navigation and review for", units.length, "units.");
} finally {
  await browser?.close();
  await server.close();
}
