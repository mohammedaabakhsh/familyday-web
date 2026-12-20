// Fixed Saudi dates keep the 22-day demo reproducible after the campaign ends.
// By default serve the built static site. CHECK_SITE_URL optionally checks the deployed copy.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { preview } from "vite";

const server = process.env.CHECK_SITE_URL
  ? null
  : await preview({
      configFile: "vite.pages.config.ts",
      preview: { host: "127.0.0.1", port: 4177, open: false },
    });
const base = new URL(process.env.CHECK_SITE_URL || server.resolvedUrls.local[0]);
const launchDate = "2026-12-21T09:00:00+03:00";
let browser;

async function visit(route, width, test, time = launchDate) {
  const page = await browser.newPage({
    viewport: { width, height: 844 },
    timezoneId: "Asia/Riyadh",
    locale: "ar-SA",
    reducedMotion: "reduce",
    serviceWorkers: "block",
  });
  const errors = [];
  page.setDefaultTimeout(server ? 10000 : 25000);
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("response", (res) => {
    if (res.status() >= 400) errors.push(res.status() + " " + res.url());
  });
  await page.route("**/*", (route) => {
    const req = route.request();
    if (req.url().startsWith(base.href) && ["GET", "HEAD"].includes(req.method())) return route.continue();
    errors.push("Unexpected request " + req.url());
    return route.abort();
  });
  try {
    await page.clock.setFixedTime(new Date(time));
    await page.goto(base + "#" + route);
    await test(page);
    await checkWidth(page);
    assert.deepEqual(errors, []);
  } catch (err) {
    console.error("Failed at", page.url(), width, time, errors);
    throw err;
  } finally {
    await page.close();
  }
}

async function checkWidth(page) {
  assert.ok(
    await page.evaluate(async () => {
      await document.fonts.ready;
      return document.documentElement.scrollWidth <= window.innerWidth;
    }),
    "Page overflows horizontally",
  );
}

const promo = (id) => '[data-limited-offer="limited-' + id + '"]';
const date = (page, iso) => page.locator('.fd-calendar td[data-day="' + iso + '"] button');
const click = (page, name) => page.getByRole("button", { name, exact: true }).click();
const amount = async (locator) =>
  Number((await locator.innerText()).replaceAll(",", "").match(/[0-9.]+/)?.[0]);

async function checkRails(page) {
  const cards = page.locator(".limited-offers-list [data-limited-offer]");
  await cards.first().waitFor();
  assert.equal(await cards.count(), 15);
  const pyramid = page.locator(promo(2));
  assert.match(await pyramid.innerText(), /399/);
  assert.match(await pyramid.innerText(), /الضيافة السعودية/);
  assert.doesNotMatch(await pyramid.innerText(), /ديسمبر|يناير/);
  const rows = await page.locator(".view-home .home-offers-list").evaluateAll((rails) =>
    rails.map((row) => {
      const rects = [...row.children].map((card) => card.getBoundingClientRect());
      const bounds = row.getBoundingClientRect();
      return {
        lines: new Set(rects.map((rect) => rect.top)).size,
        count: rects.length,
        visible: rects.filter((rect) => rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1)
          .length,
      };
    }),
  );
  assert.deepEqual(
    rows.map((row) => row.count),
    [15, 6],
  );
  assert.ok(rows.every((row) => row.lines === 1));
  if (page.viewportSize().width >= 1024) {
    assert.ok(rows.every((row) => row.visible === 3));
    await page.getByRole("button", { name: "العرض التالي", exact: true }).first().click();
    await page.waitForFunction(() => Math.abs(document.querySelector(".limited-offers-list").scrollLeft) > 1);
  }
  await checkWidth(page);
  await click(page, "العروض");
  await page.locator(".offer-places").waitFor();
  for (const [name, count, regular] of [
    ["المنتجع", 12, 4],
    ["الاستراحة", 2, 2],
    ["الشاليه", 1, 2],
  ]) {
    await page.locator(".offer-places button").filter({ hasText: name }).click();
    assert.equal(await cards.count(), count);
    assert.equal(await page.locator(".offers-showcase .offer-banner-button").count(), regular);
    await checkWidth(page);
  }
  await page.locator(promo("chalet")).click();
  await page.locator(".limited-offer-detail").waitFor();
}

async function checkOffer({ id, width = 390, nights = 1, total, gift, extras = 0, choices = 0 }) {
  await visit("home", width, async (page) => {
    await page.locator(promo(id)).click();
    const detail = page.locator(".limited-offer-detail");
    await detail.waitFor();
    assert.match(await detail.innerText(), /ديسمبر[\s\S]*يناير/);
    await checkWidth(page);
    await click(page, "اختيار العرض");
    await page.locator(".pilot-offers-toggle small").waitFor();
    assert.equal(new URL(page.url()).hash, "#dates/" + id);
    await page.locator(".pilot-offers-toggle").click();
    const selected = page.locator(".pilot-offer-card").first();
    assert.equal(await selected.getAttribute("data-limited-offer"), "limited-" + id);
    assert.equal(await selected.getAttribute("aria-pressed"), "true");
    assert.equal(await page.locator(".pilot-offer-card[data-limited-offer]").count(), 1);
    await click(page, "إغلاق العروض");
    await page.locator(".pilot-offers-sheet").waitFor({ state: "hidden" });
    await checkWidth(page);
    await date(page, "2026-12-23").click();
    if (nights === 1) await date(page, "2026-12-24").click();
    else {
      await date(page, "2026-12-25").and(page.locator("[data-range-end=true]")).waitFor();
      assert.equal(await amount(date(page, "2026-12-24").locator(".calendar-day-price")), total - 850);
    }
    assert.equal(await amount(page.locator(".date-sticky-action .price-amount")), total - extras);
    await click(page, "التالي");
    await page.locator(".view-addons .selection-summary").waitFor();
    if (choices) {
      const options = page.locator("input[name=offer-gift]");
      assert.equal(await options.count(), choices);
      assert.ok(await options.first().isChecked());
      await page.locator(".offer-gift").filter({ hasText: gift }).click();
      assert.equal(await page.locator("input[name=offer-gift]:checked").count(), 1);
    }
    if (id === 21) {
      const slide = "الزحليقة الهوائية الكبيرة";
      await page.locator(".extras-trigger").getByText(slide, { exact: true }).click();
      await click(page, "إضافة · " + slide);
      assert.equal(await amount(page.locator(".view-addons .booking-price-action strong")), extras);
    }
    if (gift) assert.match(await page.locator(".view-addons .offer-gifts").innerText(), gift);
    await checkWidth(page);
    await page.locator(".view-addons .sticky-action .primary").click();
    const review = page.locator(".view-review");
    const finalPrice = review.locator(".review-sticky-action .price-amount");
    assert.equal(await amount(finalPrice), total);
    if (gift) assert.match(await review.locator(".offer-gifts").innerText(), gift);
    assert.equal(await amount(review.locator(".price-total dd")), total);
    assert.doesNotMatch(await review.innerText(), /خصم 0٪|وفّرت 0 /);
    if (id === 20) assert.match(await review.locator(".companion-stay").innerText(), /القسم الثاني/);
    if (choices || id === 21) {
      await page.reload();
      assert.equal(await amount(finalPrice), total);
      if (gift) assert.match(await review.locator(".offer-gifts").innerText(), gift);
    }
  });
}

try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  for (const width of [320, 390, 1366]) await visit("home", width, checkRails);
  const scenarios = [
    { id: 2, width: 320, total: 399, gift: /الضيافة السعودية/ },
    { id: 1, total: 850, gift: /جلسة/ },
    { id: 3, total: 850, gift: /بوكس الألعاب/, choices: 3 },
    { id: 4, total: 700 },
    { id: 5, nights: 2, total: 1275 },
    { id: 6, total: 850, gift: /بوكس شوكولاتة/, choices: 2 },
    { id: 7, total: 599, gift: /الضيافة السعودية[\s\S]*جلسة[\s\S]*روب ومناشف/ },
    { id: 8, total: 850, gift: /روب ومناشف/ },
    { id: 9, total: 599 },
    { id: 10, total: 595 },
    { id: 12, total: 850, gift: /بوكس شوكولاتة/ },
    { id: 13, total: 700 },
    { id: 20, total: 850 },
    { id: 21, total: 1000, extras: 150 },
    { id: "chalet", width: 1366, nights: 2, total: 850 },
  ];
  for (let i = 0; i < scenarios.length; i += 3) await Promise.all(scenarios.slice(i, i + 3).map(checkOffer));

  await visit(
    "home",
    390,
    async (page) => {
      await page.locator(promo(2)).waitFor();
      await page.clock.setFixedTime(new Date("2027-01-12T00:00:00+03:00"));
      await page.reload();
      await page.locator(".home-offer-tile").first().waitFor();
      assert.equal(await page.locator(".limited-offers-list").count(), 0);
      await page.goto(base + "#dates/2");
      await click(page, "استعراض العروض");
      const first = page.locator(".pilot-offer-card").first();
      assert.match(await first.innerText(), /عرض 10 ساعات/);
      assert.equal(await page.locator(".pilot-offer-card[data-limited-offer]").count(), 0);
      await first.click();
      await page.locator(".pilot-offers-toggle small").waitFor();
    },
    "2027-01-11T23:59:59+03:00",
  );
  console.log(
    "Passed all 15 limited offers, campaign rails, offer selection, calendar pricing, gifts, paired sections, slide, consecutive nights, saved choices, expiry and regular offers.",
  );
} finally {
  await browser?.close();
  await server?.close();
}
