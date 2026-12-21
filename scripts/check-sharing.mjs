// Capture the handoff to the OS in memory. No real share targets or clipboard are used.
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { preview } from "vite";

const server = process.env.CHECK_SITE_URL
  ? null
  : await preview({
      configFile: "vite.pages.config.ts",
      preview: { host: "127.0.0.1", port: 4179, open: false },
    });
const base = new URL(process.env.CHECK_SITE_URL || server.resolvedUrls.local[0]);
const errors = [];
let browser;

async function openPage(width, url) {
  const page = await browser.newPage({
    viewport: { width, height: 844 },
    locale: "ar-SA",
    timezoneId: "Asia/Riyadh",
    reducedMotion: "reduce",
    serviceWorkers: "block",
  });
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
  await page.addInitScript(() => {
    window.shares = [];
    window.copies = [];
    Object.defineProperties(navigator, {
      share: {
        writable: true,
        value: async (data) => {
          window.shares.push(data);
          if (window.shareError) throw new DOMException("Share failed", window.shareError);
        },
      },
      clipboard: { value: { writeText: async (text) => window.copies.push(text) } },
    });
  });
  await page.clock.setFixedTime(new Date("2026-12-21T09:00:00+03:00"));
  await page.goto(url);
  return page;
}

const button = (page, name) => page.getByRole("button", { name, exact: true });

async function share(page, label, expectedUrl) {
  await button(page, label).click();
  const data = await page.evaluate(() => window.shares.pop());
  assert.equal(data.url, expectedUrl);
  assert.ok(data.title);
  assert.doesNotMatch(JSON.stringify(data), /private-test|#review|booking-draft/);
  return data;
}

// Change the query to trigger a new document in the same browser storage.
async function checkSavedReview(page, expected) {
  const key = "familyday:" + base.pathname + ":booking-draft-v1";
  const draft = () => page.evaluate((key) => JSON.parse(localStorage.getItem(key)), key);
  const before = await draft();
  assert.equal(before.selectedKey, "3");
  assert.deepEqual(before.giftIds, ["games-box"]);
  await page.goto(base + "#cabin/2");
  await page.locator(".view-cabin .gallery-photo").waitFor();
  assert.deepEqual(await draft(), before);
  await page.goto(base + "?link=1#review/2");
  await page.waitForURL(base + "?link=1#dates/2");
  await page.locator(".fd-calendar").waitFor();
  assert.deepEqual(await draft(), before);
  await page.goto(base + "#review/3");
  await page.locator(".view-review .price-total").waitFor();
  assert.deepEqual(await share(page, "مشاركة ملخص الحجز", expected.url), expected);

  // Even a direct review link cannot skip a missing required selection.
  await page.evaluate((key) => {
    const value = JSON.parse(localStorage.getItem(key));
    localStorage.setItem(key, JSON.stringify({ ...value, giftIds: [] }));
  }, key);
  await page.reload();
  await page.locator(".view-addons .offer-gift").first().waitFor();
  assert.equal(await button(page, "مشاركة ملخص الحجز").count(), 0);
  assert.equal(await page.locator(".offer-gift input:checked").count(), 0);
}

async function chooseNight(page) {
  await button(page, "اختيار العرض").click();
  await page.locator(".pilot-offers-toggle small").waitFor();
  for (const day of ["2026-12-23", "2026-12-24"])
    await page.locator('.fd-calendar td[data-day="' + day + '"] button').click();
  await button(page, "اختيار الإضافات").click();
}

async function shareSlide() {
  const page = await openPage(390, base + "#offers/limited-21");
  await chooseNight(page);
  await button(page, "مراجعة الحجز").click();
  const { text } = await share(page, "مشاركة ملخص الحجز", base + "#cabin/21");
  assert.match(text, /الإقامة.*850/);
  assert.match(text, /الزحليقة.*150.*450/);
  assert.equal(text.match(/الزحليقة/g)?.length, 1);
  assert.match(text, /الإجمالي.*1,?000/);
  await page.close();
}

async function shareReview() {
  const page = await openPage(320, base + "?source=private-test#offers/limited-3");
  const offer = await share(page, "مشاركة العرض", base + "#offers/limited-3");
  assert.match(offer.text, /اختر هدية واحدة/);
  await chooseNight(page);
  await page.locator(".offer-gift").filter({ hasText: "بوكس الألعاب" }).click();
  await page.locator(".extras-trigger").getByText("الطلبات الإضافية", { exact: true }).click();
  const towels = "روب ومناشف لشخص واحد";
  await button(page, "إضافة · " + towels).click();
  await button(page, "مراجعة الحجز").click();
  const label = "مشاركة ملخص الحجز";
  const summary = await share(page, label, base + "#cabin/3");
  assert.match(summary.text, /الكوخ الكلاسيكي/);
  assert.match(summary.text, /23 ديسمبر[\s\S]*24 ديسمبر/);
  assert.match(summary.text, /بوكس الألعاب.*مجان/);
  assert.doesNotMatch(summary.text, /الضيافة السعودية|جلسة السينما/);
  assert.match(summary.text, /روب ومناشف.*20/);
  assert.match(summary.text, /الإجمالي.*870/);

  // Sharing again must reflect changes made from inside the review.
  await button(page, "حذف " + towels).click();
  const updated = await share(page, label, summary.url);
  assert.doesNotMatch(updated.text, /روب ومناشف/);
  assert.match(updated.text, /الإجمالي.*850/);
  await page.evaluate(() => (window.shareError = "AbortError"));
  await button(page, label).click();
  assert.equal(await page.evaluate(() => window.shares.length), 1);
  assert.equal(await page.getByRole("dialog").count(), 0);

  await page.evaluate(() => (window.shareError = "NotAllowedError"));
  await button(page, label).click();
  const manual = await page.getByRole("textbox", { name: "نص المشاركة" }).inputValue();
  assert.ok(manual.includes(updated.text) && manual.includes(updated.url));
  await button(page, "إغلاق").click();
  assert.deepEqual(await page.evaluate(() => window.copies), []);

  await page.evaluate(() => (navigator.share = undefined));
  await button(page, label).click();
  assert.deepEqual(await page.evaluate(() => window.copies), [manual]);
  await checkSavedReview(page, updated);
  await page.close();
  return summary.url;
}

try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  await shareSlide();
  // A recipient without a draft opens the public lodging, never the sender's review.
  const url = await shareReview();
  const page = await openPage(1366, url);
  await page.locator(".view-cabin .gallery-photo").waitFor();
  assert.match((await share(page, "مشاركة الإقامة", url)).title, /الكوخ الكلاسيكي/);
  await page.goto(base + "#locations");
  const location = page.locator(".branch-location-row").first();
  const map = await location.locator(".branch-location-map").getAttribute("href");
  await share(page, "مشاركة موقع منتجع يوم العائلة", map);

  const label = "مشاركة العرض";
  await page.goto(base + "#offers");
  await page.locator(".offer-places").waitFor();
  assert.equal(await button(page, label).count(), 0);
  for (const [id, title, expected] of [
    ["midweek", /عرض وسط الأسبوع/, /20\s*[٪%]/],
    ["limited-2", /الكوخ الهرمي/, /399[\s\S]*الضيافة السعودية/],
    ["limited-21", /القسم الثاني/, /الزحليقة.*150.*450[\s\S]*1,?000/],
  ]) {
    const link = base + "#offers/" + id;
    await page.goto(link);
    await page.locator(".offer-showcase-detail").filter({ hasText: title }).waitFor();
    const data = await share(page, label, link);
    assert.match(data.title, title);
    assert.match(data.text, expected);
  }

  const unavailable = page.locator(".view-offers .page-intro[role=status]");
  await page.goto(base + "#offers/missing-offer");
  await unavailable.waitFor();
  assert.equal(await button(page, label).count(), 0);
  await page.clock.setFixedTime(new Date("2027-01-12T00:01:00+03:00"));
  await page.goto(base + "?source=private-test#offers/limited-2");
  await unavailable.waitFor();
  assert.equal(await button(page, label).count(), 0);
  assert.deepEqual(errors, []);
  console.log(
    "Passed public share links, current review totals and gifts, expiry, cancellation and copy fallback.",
  );
} finally {
  await browser?.close();
  await server?.close();
}
