// Exercise the built static app and its demo sign-in on loopback only.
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

async function checkDesktopOffers(page, click) {
  const tiles = page.locator(".home-offer-tile");
  await tiles.first().waitFor();
  await page.evaluate(() => document.fonts.ready);
  const rects = await tiles.evaluateAll((nodes) =>
    nodes.map((node) => node.getBoundingClientRect().toJSON()),
  );
  assert.equal(rects.length, 6);
  assert.equal(new Set(rects.map((rect) => rect.top)).size, 2);
  assert.ok(rects.every((rect) => rect.bottom <= page.viewportSize().height));
  const search = await page.locator(".home-search-button").boundingBox();
  const browse = await page.locator(".home-browse-all").boundingBox();
  assert.equal(search.y, browse.y);
  await click("العروض");
  const cards = page.locator(".offer-banner-button");
  await cards.first().waitFor();
  assert.equal(await cards.count(), 4);
  const layout = await cards.evaluateAll((nodes) =>
    nodes.map((node) => ({
      top: node.getBoundingClientRect().top,
      fits:
        node.getBoundingClientRect().bottom <= window.innerHeight && node.scrollWidth <= node.clientWidth + 1,
    })),
  );
  assert.equal(new Set(layout.map((rect) => rect.top)).size, 2);
  assert.ok(layout.every((rect) => rect.fits));
  await page.locator(".offer-places button").filter({ hasText: "الشاليه" }).click();
  assert.equal(await cards.count(), 2);
  await cards.first().click();
  await page.locator(".offer-terms").waitFor();
  await click("رجوع");
  await page.locator(".offer-places .active").filter({ hasText: "الشاليه" }).waitFor();
  await cards.first().click();
  await click("اختيار العرض");
  await page.locator('[data-unit-id="chalet"]').waitFor();
  assert.equal(await page.locator(".stay-card").count(), 1);
  await page.locator(".stay-card .stay-open").click();
  await click("التالي");
  const calendar = await page.locator(".view-dates .fd-calendar").boundingBox();
  const summary = await page.locator(".date-sticky-action").boundingBox();
  assert.ok(calendar.x >= summary.x + summary.width);
  assert.ok(summary.y + summary.height <= page.viewportSize().height);
  await click("استعراض العروض");
  await page.locator(".pilot-offer-card").first().click();
  await page.locator(".pilot-offers-toggle small").waitFor();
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

async function saveContact(page, click, submit) {
  const name = page.getByLabel("الاسم الكامل");
  const phone = page.getByLabel("رقم الجوال");
  await name.fill("   ");
  await phone.fill("٠٥١٢");
  await click(submit);
  for (const field of [name, phone]) assert.equal(await field.getAttribute("aria-invalid"), "true");
  await name.fill("  ضيف   تجريبي  ");
  await phone.fill("٠٥٠ ١٢٣ ٤٥٦٧");
  await click(submit);
}

async function checkAccount(page, click) {
  await click("تسجيل الدخول");
  const methods = page.getByRole("group", { name: "طريقة تسجيل الدخول" });
  await methods.waitFor();
  assert.equal(await methods.getByRole("button").count(), 3);
  assert.equal(await page.locator('input[type="tel"]').count(), 0);
  await click("المتابعة بالبريد الإلكتروني");
  await page.getByLabel("البريد الإلكتروني").fill("guest@example.com");
  await click("متابعة برمز تحقق");
  const code = await page.locator(".shared-login [role=status] strong").innerText();
  assert.match(code, /^\d{6}$/);
  const input = page.getByLabel("رمز التحقق");
  await input.fill(code === "000000" ? "111111" : "000000");
  await click("تسجيل الدخول");
  await page.locator(".shared-login [role=alert]").waitFor();
  await input.fill(code);
  await click("تسجيل الدخول");
  await click("البيانات الشخصية");
  const address = page.getByLabel("بريد تسجيل الدخول");
  assert.equal(await address.inputValue(), "guest@example.com");
  assert.equal(await address.isEditable(), false);
  await saveContact(page, click, "حفظ التعديلات");
  await page.reload();
  assert.equal(await page.getByLabel("الاسم الكامل").inputValue(), "ضيف تجريبي");
  assert.equal(await page.getByLabel("رقم الجوال").inputValue(), "0501234567");
  await click("رجوع");
  await click("تسجيل الخروج");
  await page.reload();
  await page.locator(".account-sign-in").waitFor();
  await click("البيانات الشخصية");
  for (const field of ["الاسم الكامل", "رقم الجوال", "البريد الإلكتروني"])
    assert.equal(await page.getByLabel(field).inputValue(), "");
}

async function checkUnit(unit) {
  const cabin = "cabin/" + unit.id;
  await visit(unit.id === 1 ? "account-info/profile" : cabin, 390, async (page, click) => {
    if (unit.id === 1) {
      await saveContact(page, click, "حفظ التعديلات");
      await page.goto(base + "#" + cabin);
    }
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
    if (unit.id === 1 || unit.id === 21) {
      await click("تسجيل الدخول والمتابعة");
      await click(unit.id === 1 ? "المتابعة باستخدام Google" : "المتابعة باستخدام Apple");
      if (unit.id === 21) {
        await page.getByLabel("الاسم الكامل").waitFor();
        await click("إغلاق");
        await click("استكمال البيانات");
        await saveContact(page, click, "حفظ ومتابعة");
      }
      await page.getByRole("dialog").waitFor({ state: "hidden" });
      assert.deepEqual(await page.locator(".review-contact bdi").allTextContents(), [
        "ضيف تجريبي",
        "0501234567",
      ]);
      assert.ok(await page.getByRole("button", { name: "تأكيد الحجز", exact: true }).isDisabled());
    }
    if (unit.id === 21) {
      const selected = page.locator(".addon-list");
      assert.match(await selected.innerText(), /450/);
      await page.reload();
      assert.match(await selected.innerText(), /450/);
      await page.locator(".review-contact").waitFor();
      await click("تعديل البيانات");
      await page.getByLabel("رقم الجوال").fill("+966 50 123 4567");
      await click("حفظ ومتابعة");
      await page.getByRole("dialog").waitFor({ state: "hidden" });
      assert.equal(await page.locator(".review-contact bdi").last().innerText(), "+966501234567");
      await page.locator(".review-remove").click();
      await page.locator(".review-panel p[role=status]").filter({ hasText: "دون إضافات" }).waitFor();
    }
  });
}

try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  await visit("account", 320, checkAccount);
  for (const width of [1024, 1440]) await visit("home", width, checkDesktopOffers);
  for (const width of [320, 390, 1440]) await visit("home", width, checkSearch);
  for (let i = 0; i < units.length; i += 3) await Promise.all(units.slice(i, i + 3).map(checkUnit));
  console.log(
    "Passed demo sign-in, profile, desktop offers, search, sorting, filters, back navigation and review for",
    units.length,
    "units.",
  );
} finally {
  await browser?.close();
  await server.close();
}
