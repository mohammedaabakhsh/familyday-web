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

async function checkOfferTerms(page) {
  const section = page.locator(".offer-showcase-detail .offer-terms");
  assert.equal(await section.locator("h2").innerText(), "الشروط والأحكام");
  const terms = await section.locator("ul > li").allInnerTexts();
  const notice = "تُطبّق الشروط والأحكام.";
  assert.ok(terms.length > 1, "Keep the conditions specific to this offer");
  assert.equal(terms.at(-1), notice);
  assert.equal(terms.filter((term) => term === notice).length, 1);
}

async function checkRails(page) {
  const cards = page.locator(".limited-offers-list [data-limited-offer]");
  await cards.first().waitFor();
  assert.equal(await cards.count(), 15);
  const pyramid = page.locator(promo(2));
  assert.match(await pyramid.innerText(), /399/);
  assert.match(await pyramid.innerText(), /الضيافة السعودية/);
  await page.getByRole("heading", { name: "عروض حصرية لفترة محدودة", exact: true }).waitFor();
  assert.equal(await pyramid.locator(".offer-period").innerText(), "21 ديسمبر – 11 يناير");
  assert.doesNotMatch(await pyramid.locator(".offer-showcase-banner").innerText(), /ديسمبر|يناير|خليج سلمان/);
  const dateBox = await pyramid.locator(".offer-period").boundingBox();
  const moreBox = await pyramid.locator(".offer-more-label").boundingBox();
  assert.ok(dateBox.x >= moreBox.x + moreBox.width, "Stay dates should be right of the details link");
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
    const regularCards = page.locator(".offers-showcase .offer-banner-button");
    assert.equal(await regularCards.count(), regular);
    await checkWidth(page);
    for (let i = 0; i < regular; i++) {
      await regularCards.nth(i).click();
      await checkOfferTerms(page);
      await click(page, "رجوع");
      await page.locator(".offer-places .active").filter({ hasText: name }).waitFor();
    }
  }
  await page.locator(promo("chalet")).click();
  await page.locator(".limited-offer-detail").waitFor();
}

const slide = "الزحليقة الهوائية الكبيرة";

async function checkBenefits(page, step, { id, benefits = [], gift, otherGifts }) {
  const view = page.locator(".view-" + step);
  await view.locator(".selection-summary").waitFor();
  assert.equal(await view.locator(".offer-benefits").count(), 1);
  const panel = view.locator(".selection-summary + .offer-benefits");
  assert.ok(await panel.isVisible(), "Offer benefits should follow the stay summary");
  const text = await panel.innerText();
  for (const benefit of benefits) assert.match(text, benefit);
  if (step === "addons") {
    assert.match(await view.locator(".sticky-action .primary").innerText(), /مراجعة الحجز/);
    const subtotal = view.locator(".sticky-action .booking-price-action");
    if (id === 21) {
      assert.match(await subtotal.innerText(), /مجموع الإضافات/);
      assert.equal(await amount(subtotal), 150);
    } else assert.equal(await subtotal.count(), 0);
  }
  if (gift) {
    assert.match(text, gift);
    assert.match(text, /مجان/);
    if (otherGifts && step === "review") {
      assert.equal(await panel.locator("input").count(), 0);
      assert.doesNotMatch(text, otherGifts);
    }
  }
  if (id === 21) {
    assert.doesNotMatch(text, /اختيارية|لم تُضَف/);
    assert.equal(await view.getByRole("button", { name: "إضافة · " + slide }).count(), 0);
    assert.equal(await view.getByRole("button", { name: "حذف " + slide }).count(), 0);
    assert.equal(await view.locator(".extras-trigger, .addon-list").filter({ hasText: slide }).count(), 0);
  }
}

async function checkChoices(page, { choices, gift }) {
  const options = page.locator(".offer-gift input");
  assert.equal(await options.count(), choices);
  const selected = page.locator(".offer-gift input:checked");
  assert.equal(await selected.count(), 0);
  const error = page.getByText("يرجى اختيار هديتك للمتابعة.", { exact: true });
  assert.ok(await error.isHidden());
  await page.locator(".view-addons .sticky-action .primary").click();
  await error.waitFor();
  assert.equal(await page.locator(".view-review").count(), 0);
  await page.locator(".offer-gift").filter({ hasText: gift }).click();
  await error.waitFor({ state: "hidden" });
  assert.equal(await selected.count(), 1);
}

async function checkPriceSummary(page, { id, total, gift, otherGifts, giftCount, nights, extension = 0 }) {
  const summary = page.locator(".view-review .price-breakdown");
  const rows = (kind) => summary.locator('[data-kind="' + kind + '"]');
  assert.equal(await amount(summary.locator(".price-total dd")), total);
  assert.equal(await amount(page.locator(".review-sticky-action .price-amount")), total);
  if (nights === 2) {
    assert.equal(await rows("stay").count(), 2);
    assert.equal(await amount(rows("stay").first().locator("dd")), rates.demoNightly);
    const second = rows("stay").last();
    assert.match(await second.innerText(), /الليلة الثانية/);
    if (total === rates.demoNightly) assert.match(await second.locator("dd").innerText(), /مجان/);
    else assert.equal(await amount(second.locator("dd")), total - rates.demoNightly);
  } else {
    assert.equal(await amount(rows("stay").locator("dd")), total - (id === 21 ? 150 : 0) - extension);
  }
  assert.equal(await rows("extension").count(), extension ? 1 : 0);
  if (extension) assert.equal(await amount(rows("extension").locator("dd")), extension);
  assert.equal(await rows("gift").count(), giftCount ?? (gift ? 1 : 0));
  if (gift) {
    assert.match((await rows("gift").allInnerTexts()).join(" "), gift);
    for (const line of await rows("gift").locator("dd").allInnerTexts()) assert.match(line, /مجان/);
  }
  if (otherGifts) assert.doesNotMatch(await summary.innerText(), otherGifts);
  assert.equal(await rows("addon").count(), 0);
  assert.equal(await rows("companion").count(), id === 20 ? 1 : 0);
  if (id === 20) assert.match(await rows("companion").innerText(), /القسم الثاني[\s\S]*مجان/);
  assert.equal(await rows("automatic").count(), id === 21 ? 1 : 0);
  if (id === 21) {
    assert.ok((await rows("automatic").innerText()).includes(slide));
    assert.equal(await amount(rows("automatic").locator("dd")), 150);
    assert.equal(await amount(rows("automatic").locator("del")), 450);
    assert.equal((await summary.innerText()).split(slide).length, 2);
  }
}

// Compare only the invariant parts. Gifts, available services and invoice rows depend on the plan.
async function commonCheckout(page, step) {
  const view = page.locator(".view-" + step);
  await view.locator(".selection-summary").waitFor();
  const parts =
    step === "addons"
      ? ".addons-page-title, .addons-intro"
      : ".review-grid, .policy-preview, .review-sticky-action .primary";
  const values = await view.locator(".selection-summary, " + parts).allTextContents();
  assert.equal(values.length, step === "addons" ? 3 : 4);
  return { values, photo: await view.locator(".selection-summary img").getAttribute("src") };
}

async function withoutOffer(unit, width, day, nights) {
  const result = {};
  await visit("cabin/" + unit, width, async (page) => {
    await click(page, "اختيار الموعد والعروض");
    await date(page, "2026-12-" + day).click();
    await date(page, "2026-12-" + (day + nights)).click();
    await click(page, "اختيار الإضافات");
    result.addons = await commonCheckout(page, "addons");
    assert.equal(await page.locator(".offer-benefits, .view-addons .booking-price-action").count(), 0);
    await page.locator(".view-addons .sticky-action .primary").click();
    result.review = await commonCheckout(page, "review");
    assert.equal(await page.locator(".offer-benefits").count(), 0);
    const rate =
      unit === 20 ? rates.firstSectionNightly : unit === 21 ? rates.secondSectionNightly : rates.demoNightly;
    assert.equal(await amount(page.locator(".view-review .price-total dd")), rate * nights);
  });
  return result;
}

async function checkRegularOffer([unit, title, day, discount]) {
  const baseline = await withoutOffer(unit, 390, day, 1);
  await visit("cabin/" + unit, 390, async (page) => {
    await click(page, "اختيار الموعد والعروض");
    await click(page, "استعراض العروض");
    await page.locator(".pilot-offer-card").filter({ hasText: title }).click();
    await page.locator(".pilot-offers-toggle small").waitFor();
    await date(page, "2026-12-" + day).click();
    const extension = discount === 45 ? 80 : 0;
    if (extension) await page.locator(".offer-extension select").selectOption("2");
    else await date(page, "2026-12-" + (day + 1)).click();
    const rate = unit === 20 ? rates.firstSectionNightly : rates.demoNightly;
    const total = (rate * (100 - discount)) / 100 + extension;
    const benefits = [new RegExp(discount + "\\s*[٪%]")];
    if (extension) benefits.push(/ينتهي العرض الساعة 4 صباحًا من اليوم التالي/);
    assert.equal(await amount(page.locator(".date-sticky-action .price-amount")), total);
    const dates = await page.locator(".cabin-date-fields").innerText();
    await click(page, "اختيار الإضافات");
    await checkBenefits(page, "addons", { benefits });
    assert.deepEqual(await commonCheckout(page, "addons"), baseline.addons);
    await page.locator(".view-addons .sticky-action .primary").click();
    await checkBenefits(page, "review", { benefits });
    assert.deepEqual(await commonCheckout(page, "review"), baseline.review);
    await checkPriceSummary(page, { total, extension });

    for (const screen of ["addons", "dates", "cabin"]) {
      await click(page, "رجوع");
      await page.locator(".view-" + screen).waitFor();
    }
    await click(page, "معلومات الإقامة");
    await page.locator(".stay-times").waitFor();
    assert.match(await page.locator(".stay-times").innerText(), /12 ظهرًا/);
    await click(page, "اختيار الموعد والعروض");
    await page.locator(".pilot-offers-toggle small").waitFor();
    assert.equal(await page.locator(".cabin-date-fields").innerText(), dates);
    assert.ok((await page.locator(".pilot-offers-toggle").innerText()).includes(title));
    assert.equal(await amount(page.locator(".date-sticky-action .price-amount")), total);
    await click(page, "اختيار الإضافات");
    await checkBenefits(page, "addons", { benefits });
  });
}

async function checkNewRegularJourney() {
  await visit("offers/limited-2", 390, async (page) => {
    const hit = (name) => click(page, name);
    await hit("اختيار العرض");
    await page.locator(".pilot-offers-toggle small").waitFor();
    await date(page, "2026-12-23").click();
    await date(page, "2026-12-24").click();
    await hit("اختيار الإضافات");
    await page.locator(".view-addons .offer-benefits").waitFor();
    await page.locator(".extras-trigger").filter({ hasText: "الطلبات الإضافية" }).click();
    await hit("إضافة · روب ومناشف لشخص واحد");
    await hit("مراجعة الحجز");
    assert.equal(await amount(page.locator(".view-review .price-total dd")), 419);
    await page.goto(base + "#offers/midweek");
    await hit("اختيار العرض");
    await page.locator('[data-unit-id="2"] .stay-card-details').click();
    await hit("اختيار الموعد والعروض");
    await page.locator(".pilot-offers-toggle").waitFor();
    assert.equal(
      await page.locator(".pilot-offers-toggle small").count(),
      0,
      "A new regular offer journey must not preselect an old campaign",
    );
    await hit("استعراض العروض");
    await page.locator(".pilot-offer-card").filter({ hasText: "عرض وسط الأسبوع" }).click();
    await page.locator(".pilot-offers-sheet").waitFor({ state: "hidden" });
    await hit("اختيار الإضافات");
    await hit("مراجعة الحجز");
    assert.equal(await amount(page.locator(".view-review .price-total dd")), 700);
    assert.equal(await page.locator('.view-review [data-kind="gift"]').count(), 0);
  });
}

async function checkCabinChange(limited) {
  await visit("cabin/2", 390, async (page) => {
    await click(page, "اختيار الموعد والعروض");
    if (limited) {
      await click(page, "استعراض العروض");
      await page.locator('.pilot-offer-card[data-limited-offer="limited-2"]').click();
      await page.locator(".pilot-offers-sheet").waitFor({ state: "hidden" });
    }
    for (const day of [23, 24]) await date(page, "2026-12-" + day).click();
    await click(page, "اختيار الإضافات");
    await page.locator(".extras-trigger").filter({ hasText: "الطلبات الإضافية" }).click();
    await click(page, "إضافة · روب ومناشف لشخص واحد");
    await click(page, "مراجعة الحجز");
    const checkTotal = async (expected) => {
      await page.locator(".view-review .price-total dd").waitFor();
      assert.equal(await amount(page.locator(".view-review .price-total dd")), expected);
    };
    await checkTotal(limited ? 419 : 870);
    assert.equal(await page.locator('.view-review [data-kind="gift"]').count(), limited ? 1 : 0);
    await click(page, "تعديل الكوخ");
    await page.locator('[data-unit-id="9"] .stay-card-details').click();
    await click(page, "اختيار الموعد والعروض");
    await click(page, "اختيار الإضافات");
    await click(page, "مراجعة الحجز");
    await checkTotal(870);
    assert.equal(await page.locator(".view-review .offer-benefits").count(), 0);
    await page.reload();
    await checkTotal(870);
    assert.equal(await page.locator('.view-review [data-kind="gift"]').count(), 0);
    assert.match(await page.locator('.view-review [data-kind="addon"]').innerText(), /روب ومناشف/);
    await click(page, "رجوع");
    await page.locator(".view-addons").waitFor();
    await click(page, "رجوع");
    await page.locator(".view-dates").waitFor();
    await click(page, "رجوع");
    await page.locator(".view-cabin").waitFor();
    await click(page, "اختيار الموعد والعروض");
    await page.locator(".view-dates").waitFor();
  });
}

async function removeSlideOffer(page) {
  await click(page, "تعديل الإضافات");
  await page.locator(".extras-trigger").filter({ hasText: "الطلبات الإضافية" }).click();
  await click(page, "إضافة · روب ومناشف لشخص واحد");
  const subtotal = page.locator(".view-addons .booking-price-action");
  assert.equal(await amount(subtotal), 170);
  await click(page, "مراجعة الحجز");
  await click(page, "تعديل الموعد والعروض");
  await page.locator(".pilot-offers-toggle").click();
  await page.locator(".pilot-offer-card").filter({ hasText: "بدون عرض" }).click();
  await page.locator(".pilot-offers-sheet").waitFor({ state: "hidden" });
  assert.equal(await amount(page.locator(".date-sticky-action .price-amount")), rates.secondSectionNightly);
  await page.locator(".date-sticky-action .primary").click();
  assert.equal(await amount(subtotal), 20);
  await click(page, "مراجعة الحجز");
  assert.equal(await amount(page.locator(".view-review .price-total dd")), rates.secondSectionNightly + 20);
  assert.equal(await page.locator(".view-review .offer-benefits").count(), 0);
  assert.doesNotMatch(await page.locator(".view-review").innerText(), /الزحليقة/);
}

async function checkOffer(scenario) {
  const { id, width = 390, nights = 1, total, choices } = scenario;
  const baseline = await withoutOffer(id, width, 23, nights);
  await visit("home", width, async (page) => {
    const card = page.locator(promo(id));
    const period = await card.locator(".offer-period").innerText();
    await card.click();
    const detail = page.locator(".limited-offer-detail");
    await detail.waitFor();
    await checkOfferTerms(page);
    assert.equal(await detail.locator(".offer-steps li").first().innerText(), "فترة الإقامة · " + period);
    if (id === 21) {
      const text = await detail.innerText();
      for (const price of [/150/, /450/, /1,?000/]) assert.match(text, price);
      assert.doesNotMatch(text, /إضافة اختيارية/);
    }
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
    assert.equal(await amount(page.locator(".date-sticky-action .price-amount")), total);
    await click(page, "اختيار الإضافات");
    await checkBenefits(page, "addons", scenario);
    assert.deepEqual(await commonCheckout(page, "addons"), baseline.addons);
    if (id === 2) {
      const subtotal = page.locator(".view-addons .booking-price-action");
      await page.locator(".extras-trigger").filter({ hasText: "الطلبات الإضافية" }).click();
      await click(page, "إضافة · روب ومناشف لشخص واحد");
      assert.equal(await amount(subtotal), 20);
      await click(page, "إزالة روب ومناشف لشخص واحد");
      assert.equal(await subtotal.count(), 0);
    }
    if (choices) await checkChoices(page, scenario);
    else assert.equal(await page.locator(".offer-gift input").count(), 0);
    const next = page.locator(".view-addons .sticky-action .primary");
    const review = page.locator(".view-review");
    await checkWidth(page);
    await next.click();
    await checkBenefits(page, "review", scenario);
    assert.deepEqual(await commonCheckout(page, "review"), baseline.review);
    await checkPriceSummary(page, scenario);
    await checkWidth(page);
    assert.doesNotMatch(await review.innerText(), /خصم 0٪|وفّرت 0 /);
    if (choices || id === 21) {
      await page.reload();
      await checkBenefits(page, "review", scenario);
      await checkPriceSummary(page, scenario);
    }
    if (id === 21) await removeSlideOffer(page);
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
      await click(page, "اختيار الإضافات");
      if (id === 20) {
        await page.locator(".extras-trigger").getByText(slide, { exact: true }).click();
        await click(page, "إضافة · " + slide);
      }
      await click(page, "مراجعة الحجز");
      const extras = page.locator(".view-review .price-breakdown").getByText(slide, { exact: true });
      await extras.waitFor();

      await page.clock.setFixedTime(new Date("2027-01-12T00:01:00+03:00"));
      await page.evaluate(() => window.dispatchEvent(new Event("focus")));
      await page.locator(".view-dates .offer-date-issue").waitFor();
      await click(page, "استعراض العروض");
      await page.locator(".pilot-offer-card").filter({ hasText: "بدون عرض" }).click();
      await date(page, "2027-01-13").click();
      await date(page, "2027-01-14").click();
      const base = await amount(page.locator(".date-sticky-action .price-amount"));
      await click(page, "اختيار الإضافات");
      await page.locator(".view-addons .selection-summary").waitFor();
      assert.equal(await page.locator(".view-addons .booking-price-action").count(), 0);
      await click(page, "مراجعة الحجز");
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
  await checkNewRegularJourney();
  await Promise.all([true, false].map(checkCabinChange));
  const scenarios = [
    { id: 2, width: 320, total: 399, benefits: [/399/], gift: /الضيافة السعودية/ },
    { id: 1, total: 850, gift: /جلسة خارجية لشخصين/ },
    { id: 3, total: 850, gift: /بوكس الألعاب/, choices: 3, otherGifts: /الضيافة السعودية|جلسة السينما/ },
    { id: 4, total: 700, benefits: [/150/] },
    { id: 5, nights: 2, total: 1275, benefits: [/50\s*[٪%]/, /الليلة الثانية/] },
    { id: 6, total: 850, gift: /بوكس شوكولاتة/, choices: 2, otherGifts: /بوكس الألعاب/ },
    {
      id: 7,
      total: 599,
      benefits: [/599/, /الضيافة السعودية/, /جلسة خارجية/],
      gift: /روب ومناشف/,
      giftCount: 3,
    },
    { id: 8, total: 850, benefits: [/تبخير/], gift: /روب ومناشف/, giftCount: 2 },
    { id: 9, total: 599, benefits: [/599/] },
    { id: 10, total: 595, benefits: [/30\s*[٪%]/] },
    { id: 12, total: 850, gift: /بوكس شوكولاتة/ },
    { id: 13, total: 700, benefits: [/150/] },
    { id: 20, total: rates.firstSectionNightly, benefits: [/القسم الثاني/, /مجان/] },
    { id: 21, width: 320, total: rates.secondSectionNightly + 150, benefits: [/الزحليقة/, /150/, /450/] },
    { id: "chalet", width: 1366, nights: 2, total: 850, benefits: [/الليلة الثانية/, /مجان/] },
  ];
  for (let i = 0; i < scenarios.length; i += 3) await Promise.all(scenarios.slice(i, i + 3).map(checkOffer));
  const recurring = [
    [2, "عرض 10 ساعات", 23, 45],
    [2, "عرض وسط الأسبوع", 23, 20],
    [2, "عرض الخميس", 24, 15],
    [2, "عرض الجمعة", 25, 10],
    [20, "عرض وسط الأسبوع", 23, 25],
    [20, "عرض الخميس", 24, 10],
    ["chalet", "عرض وسط الأسبوع", 23, 15],
    ["chalet", "عرض نهاية الأسبوع", 24, 10],
  ];
  for (let i = 0; i < recurring.length; i += 3)
    await Promise.all(recurring.slice(i, i + 3).map(checkRegularOffer));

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
      await click(page, "اختيار الإضافات");
      const regular = { benefits: [/45\s*[٪%]/] };
      await checkBenefits(page, "addons", regular);
      await page.locator(".view-addons .sticky-action .primary").click();
      await checkBenefits(page, "review", regular);
      assert.equal(await page.locator(".price-breakdown [data-kind=gift]").count(), 0);
    },
    "2027-01-11T23:59:59+03:00",
  );
  console.log(
    "Passed 15 limited and 8 regular offers, benefit panels, itemized totals, gift validation, paired sections, automatic slide, consecutive nights, saved choices and expiry.",
  );
} finally {
  await browser?.close();
  await server?.close();
}
