// Fixed Saudi dates keep the 22-day demo reproducible after the campaign ends.
// By default serve the built static site. CHECK_SITE_URL optionally checks the deployed copy.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";
import { preview } from "vite";

const server = process.env.CHECK_SITE_URL
  ? null
  : await preview({
      configFile: "vite.pages.config.ts",
      preview: { host: "127.0.0.1", port: 4177, open: false },
    });
const base = new URL(process.env.CHECK_SITE_URL || server.resolvedUrls.local[0]);
const rates = JSON.parse(readFileSync("app/stay-offer.json", "utf8"));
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

const slide = "الزحليقة الهوائية الكبيرة";

async function checkBenefits(page, step, { id, benefits = [], gift, otherGifts }, addedSlide = false) {
  const view = page.locator(".view-" + step);
  await view.locator(".selection-summary").waitFor();
  assert.equal(await view.locator(".offer-benefits").count(), 1);
  const panel = view.locator(".selection-summary + .offer-benefits");
  assert.ok(await panel.isVisible(), "Offer benefits should follow the stay summary");
  const text = await panel.innerText();
  for (const benefit of benefits) assert.match(text, benefit);
  if (gift) {
    assert.match(text, gift);
    assert.match(text, /مجان/);
    if (otherGifts && step === "review") {
      assert.equal(await panel.locator("input").count(), 0);
      assert.doesNotMatch(text, otherGifts);
    }
  }
  if (id === 21) {
    if (addedSlide) {
      assert.match(text, /300/);
      assert.match(text, /تمت الإضافة/);
    } else {
      assert.doesNotMatch(text, /300/);
      assert.match(text, step === "addons" ? /اختيارية/ : /لم ت/);
    }
  }
}

async function checkOffer(scenario) {
  const { id, width = 390, nights = 1, total, gift, extras = 0, choices = 0 } = scenario;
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
    await checkBenefits(page, "addons", scenario);
    if (choices) {
      const options = page.locator("input[name=offer-gift]");
      assert.equal(await options.count(), choices);
      assert.ok(await options.first().isChecked());
      await page.locator(".offer-gift").filter({ hasText: gift }).click();
      assert.equal(await page.locator("input[name=offer-gift]:checked").count(), 1);
    }
    const next = page.locator(".view-addons .sticky-action .primary");
    const review = page.locator(".view-review");
    const finalPrice = review.locator(".review-sticky-action .price-amount");
    if (id === 21) {
      // The discounted slide is optional. Previewing the offer must not charge the guest.
      await next.click();
      await checkBenefits(page, "review", scenario);
      assert.equal(await amount(finalPrice), total - extras);
      await click(page, "تعديل الإضافات");
      await page.locator(".extras-trigger").getByText(slide, { exact: true }).click();
      await click(page, "إضافة · " + slide);
      assert.equal(await amount(page.locator(".view-addons .booking-price-action strong")), extras);
      await checkBenefits(page, "addons", scenario, true);
    }
    await checkWidth(page);
    await next.click();
    await checkBenefits(page, "review", scenario, id === 21);
    assert.equal(await amount(finalPrice), total);
    assert.equal(await amount(review.locator(".price-total dd")), total);
    assert.doesNotMatch(await review.innerText(), /خصم 0٪|وفّرت 0 /);
    if (choices || id === 21) {
      await page.reload();
      assert.equal(await amount(finalPrice), total);
      await checkBenefits(page, "review", scenario, id === 21);
    }
    if (id === 21) {
      await click(page, "حذف " + slide);
      await checkBenefits(page, "review", scenario);
      assert.equal(await amount(finalPrice), total - extras);
    }
  });
}

// The second section discounts the slide, and the combined offer makes it
// available on the first. Neither selection may carry over at full price.
async function checkOpenBookingExpiry(id) {
  await visit(
    "offers/limited-" + id,
    390,
    async (page) => {
      await click(page, "اختيار العرض");
      await page.locator(".pilot-offers-toggle small").waitFor();
      await date(page, "2027-01-11").click();
      await date(page, "2027-01-12").click();
      await click(page, "التالي");
      await page.locator(".extras-trigger").getByText(slide, { exact: true }).click();
      await click(page, "إضافة · " + slide);
      await click(page, "مراجعة الحجز");
      const extras = page.locator(".view-review .addon-list");
      assert.match(await extras.innerText(), /الزحليقة/);

      await page.clock.setFixedTime(new Date("2027-01-12T00:01:00+03:00"));
      await page.evaluate(() => window.dispatchEvent(new Event("focus")));
      await page.locator(".view-dates .offer-date-issue").waitFor();
      await click(page, "استعراض العروض");
      await page.locator(".pilot-offer-card").filter({ hasText: "بدون عرض" }).click();
      await date(page, "2027-01-13").click();
      await date(page, "2027-01-14").click();
      const base = await amount(page.locator(".date-sticky-action .price-amount"));
      await click(page, "التالي");
      await page.locator(".view-addons .selection-summary").waitFor();
      assert.equal(await page.locator(".view-addons .booking-price-action").count(), 0);
      await click(page, "متابعة بدون إضافات");
      assert.equal(await amount(page.locator(".view-review .price-total dd")), base);
      assert.equal(await extras.count(), 0);
    },
    "2027-01-11T23:57:00+03:00",
  );
}

try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  for (const width of [320, 390, 1366]) await visit("home", width, checkRails);
  await Promise.all([20, 21].map(checkOpenBookingExpiry));
  const scenarios = [
    { id: 2, width: 320, total: 399, benefits: [/399/], gift: /الضيافة السعودية/ },
    { id: 1, total: 850, gift: /جلسة خارجية لشخصين/ },
    { id: 3, total: 850, gift: /بوكس الألعاب/, choices: 3, otherGifts: /الضيافة السعودية|جلسة السينما/ },
    { id: 4, total: 700, benefits: [/150/] },
    { id: 5, nights: 2, total: 1275, benefits: [/50\s*[٪%]/, /الليلة الثانية/] },
    { id: 6, total: 850, gift: /بوكس شوكولاتة/, choices: 2, otherGifts: /بوكس الألعاب/ },
    { id: 7, total: 599, benefits: [/599/, /الضيافة السعودية/, /جلسة خارجية/], gift: /روب ومناشف/ },
    { id: 8, total: 850, benefits: [/تبخير/], gift: /روب ومناشف/ },
    { id: 9, total: 599, benefits: [/599/] },
    { id: 10, total: 595, benefits: [/30\s*[٪%]/] },
    { id: 12, total: 850, gift: /بوكس شوكولاتة/ },
    { id: 13, total: 700, benefits: [/150/] },
    { id: 20, total: rates.firstSectionNightly, benefits: [/القسم الثاني/, /مجان/] },
    { id: 21, total: rates.secondSectionNightly + 150, extras: 150, benefits: [/الزحليقة/, /150/, /450/] },
    { id: "chalet", width: 1366, nights: 2, total: 850, benefits: [/الليلة الثانية/, /مجان/] },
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
      await date(page, "2027-01-13").click();
      await click(page, "التالي");
      await page.locator(".view-addons .selection-summary").waitFor();
      assert.equal(await page.locator(".offer-benefits").count(), 0);
      await page.locator(".view-addons .sticky-action .primary").click();
      await page.locator(".view-review .selection-summary").waitFor();
      assert.equal(await page.locator(".offer-benefits").count(), 0);
    },
    "2027-01-11T23:59:59+03:00",
  );
  console.log(
    "Passed all 15 limited offers, benefit panels on both steps, campaign rails, offer selection, calendar pricing, gifts, paired sections, optional slide, consecutive nights, saved choices, expiry and regular offers.",
  );
} finally {
  await browser?.close();
  await server?.close();
}
