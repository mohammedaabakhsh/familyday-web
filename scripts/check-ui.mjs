// Exercise the built static app on loopback only.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chromium } from "playwright";
import { preview } from "vite";

const cabins = JSON.parse(readFileSync("app/stays/cabins.json", "utf8"));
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

async function visit(route, width, check, height = 844) {
  const page = await browser.newPage({
    viewport: { width, height },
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
    await checkTypography(page.locator("body"));
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
      "Horizontal overflow",
    );
    assert.deepEqual(errors, []);
  } catch (err) {
    console.error("Failed on", page.url(), width, height, errors);
    throw err;
  } finally {
    await page.close();
  }
}

// Check both scripts. The digits in a price use the Latin subset of Tajawal.
async function checkTypography(scope) {
  const mismatches = await scope.evaluate(async (root) => {
    await document.fonts.ready;
    return [...root.querySelectorAll("*")]
      .filter((el) => {
        if (!el.getClientRects().length) return false;
        const hasText = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
        return (
          (hasText || el.matches("input, select, textarea")) &&
          !getComputedStyle(el).fontFamily.startsWith("Tajawal")
        );
      })
      .map((el) => el.outerHTML.slice(0, 100));
  });
  assert.deepEqual(mismatches, []);
}

async function checkDesktopPhoto(photo, maxHeight) {
  const { height, expectedHeight } = await photo.evaluate(async (image) => {
    await image.decode();
    const box = image.getBoundingClientRect();
    return { height: box.height, expectedHeight: (box.width * image.naturalHeight) / image.naturalWidth };
  });
  assert.ok(height > 0 && height <= maxHeight + 1, "Photo exceeds the desktop height limit");
  assert.ok(Math.abs(height - expectedHeight) <= 1, "Photo must preserve its aspect ratio");
}

async function checkDesktopPhotos(width, height) {
  await visit(
    "cabin/1",
    width,
    async (page) => {
      await checkDesktopPhoto(page.locator(".gallery-photo img"), Math.min(440, height * 0.52));
      const next = page.getByRole("button", { name: "اختيار الموعد والعروض", exact: true });
      const button = await next.boundingBox();
      assert.ok(button.y >= 0 && button.y + button.height <= height, "Next button must fit above the fold");
      assert.ok(await next.isEnabled());
    },
    height,
  );
  const slide = "الزحليقة الهوائية الكبيرة";
  await visit(
    "services/stay~" + encodeURIComponent(slide),
    width,
    async (page) => {
      await checkDesktopPhoto(page.getByRole("img", { name: slide }), Math.min(390, height * 0.42));
    },
    height,
  );
}

async function checkDesktopOffers(page, click) {
  const tiles = page.locator(".home-offer-tile");
  await tiles.first().waitFor();
  const loaded = await page.evaluate(async () => {
    const results = await Promise.all(
      [400, 500, 700].flatMap((weight) =>
        ["يوم العائلة", "Family Day 199"].map((text) => document.fonts.load(weight + " 15px Tajawal", text)),
      ),
    );
    return results.every((faces) => faces.length > 0 && faces.every((face) => face.status === "loaded"));
  });
  assert.ok(loaded, "Tajawal Arabic and Latin fonts");
  assert.equal(await tiles.count(), 6);
  for (const rail of await page.locator(".offer-rail").all()) {
    const cards = rail.locator(".home-offers-list > button");
    const rects = await cards.evaluateAll((nodes) =>
      nodes.map((node) => node.getBoundingClientRect().toJSON()),
    );
    assert.equal(new Set(rects.map((rect) => rect.top)).size, 1);
    const row = await rail.locator(".home-offers-list").boundingBox();
    const visible = rects.filter((rect) => rect.left >= row.x && rect.right <= row.x + row.width);
    assert.equal(visible.length, Math.min(3, rects.length));
    assert.ok(visible.every((rect) => rect.bottom <= page.viewportSize().height));
    if (rects.length > 3) {
      await rail.getByRole("button", { name: "العرض التالي" }).click();
      assert.ok((await cards.nth(3).boundingBox()).x >= row.x);
      await rail.getByRole("button", { name: "العرض السابق" }).click();
    }
  }
  const search = await page.locator(".home-search-button").boundingBox();
  const browse = await page.locator(".home-browse-all").boundingBox();
  assert.equal(search.y, browse.y);
  await click("العروض");
  const cards = page.locator(".offers-showcase .offer-banner-button");
  await cards.first().waitFor();
  assert.equal(await cards.count(), 4);
  const layout = await cards.evaluateAll((nodes) =>
    nodes.map((node) => ({
      top: node.getBoundingClientRect().top,
      fits: node.scrollHeight <= node.clientHeight + 1 && node.scrollWidth <= node.clientWidth + 1,
    })),
  );
  assert.equal(new Set(layout.map((rect) => rect.top)).size, 2);
  assert.ok(layout.every((rect) => rect.fits));
  await page.locator(".offer-places button").filter({ hasText: "الشاليه" }).click();
  assert.equal(await cards.count(), 2);
  await cards.first().click();
  await page.locator(".offer-terms").waitFor();
  assert.equal(await page.locator(".offer-steps li").first().innerText(), "العرض متاح لفترة معيّنة.");
  assert.equal(await page.locator(".offer-showcase-place").innerText(), "الشاليه");
  await click("رجوع");
  await page.locator(".offer-places .active").filter({ hasText: "الشاليه" }).waitFor();
  await cards.first().click();
  await click("اختيار العرض");
  await page.locator('[data-unit-id="chalet"]').waitFor();
  assert.equal(await page.locator(".stay-card").count(), 1);
  await page.locator(".stay-card .stay-open").click();
  await click("اختيار الموعد والعروض");
  const calendarView = page.locator(".view-dates .fd-calendar");
  const dateSummary = page.locator(".date-sticky-action");
  await Promise.all([calendarView.waitFor(), dateSummary.waitFor()]);
  const calendar = await calendarView.boundingBox();
  const summary = await dateSummary.boundingBox();
  assert.ok(calendar.x >= summary.x + summary.width);
  assert.ok(summary.y + summary.height <= page.viewportSize().height);
  await click("استعراض العروض");
  await page.locator(".pilot-offer-card").first().click();
  await page.locator(".pilot-offers-toggle small").waitFor();
  await checkCalendarHelp(page, click);
}

async function checkCabinComparison(page) {
  await page.getByRole("button", { name: "مقارنة الأكواخ", exact: true }).click();
  const selects = page.locator(".comparison-selects select");
  await selects.first().selectOption("9");
  await selects.last().selectOption("3");
  const cells = page.locator(".comparison-table tr").filter({ hasText: "مميزات خاصة" }).locator("td");
  const royal = await cells.first().locator(".compare-line").allTextContents();
  const classic = await cells.last().locator(".compare-line").allTextContents();
  assert(royal.includes("أكبر أكواخ المنتجع") && !classic.includes("أكبر أكواخ المنتجع"));
  assert(classic.includes("صالة واسعة") && !royal.includes("صالة واسعة"));
  await page.keyboard.press("Escape");
}

async function checkStorageScope(page) {
  const favorite = page.locator('[data-unit-id="1"] .favorite-button');
  await favorite.waitFor();
  await page.evaluate(() => {
    localStorage.setItem("familyday-favorites", '["1"]');
    localStorage.setItem("familyday-booking-draft-v1", "other project");
    localStorage.setItem("familyday-experience-v1", "other project");
  });
  await page.reload();
  await favorite.waitFor();
  assert.equal(await favorite.getAttribute("aria-pressed"), "false");
  await favorite.click();
  await page.getByText("سجّل دخولك لإضافة هذا المكان إلى المفضلة").waitFor();
  await page.locator(".back-button").click();
  await favorite.waitFor();
  assert.equal(await favorite.getAttribute("aria-pressed"), "false");
  assert.equal(
    await page.evaluate(() => localStorage.getItem("familyday:" + location.pathname + ":favorites")),
    null,
  );
  assert.deepEqual(
    await page.evaluate(() =>
      ["familyday-favorites", "familyday-booking-draft-v1", "familyday-experience-v1"].map((key) =>
        localStorage.getItem(key),
      ),
    ),
    ['["1"]', "other project", "other project"],
  );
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

async function checkLoginOptions(container) {
  const methods = container.getByRole("group", { name: "طريقة تسجيل الدخول" });
  await methods.waitFor();
  assert.equal(await methods.getByRole("button").count(), 3);
  for (const name of ["المتابعة باستخدام Apple", "المتابعة باستخدام Google", "المتابعة بالبريد الإلكتروني"]) {
    assert.ok(await methods.getByRole("button", { name, exact: true }).isDisabled());
  }
  assert.equal(await container.locator("input").count(), 0);
}

async function checkAccount(page, click) {
  await click("تسجيل الدخول");
  await checkLoginOptions(page.locator("main"));
  await click("رجوع");
  await click("البيانات الشخصية");
  for (const label of ["الاسم الكامل", "رقم الجوال"]) {
    const field = page.getByLabel(label);
    assert.ok(await field.isDisabled());
    assert.equal(await field.inputValue(), "");
    assert.ok(await field.evaluate((input) => input.required));
  }
}

async function checkPrivacyNavigation(page, click) {
  const about = page.locator(".account-about-logo");
  await click("رجوع");
  await about.waitFor();
  for (const title of ["سياسة الخصوصية", "إعدادات الخصوصية", "الشروط والأحكام"]) {
    await click(title);
    await about.waitFor({ state: "detached" });
    if (title === "سياسة الخصوصية" || title === "الشروط والأحكام") {
      assert.equal(await page.locator(".account-info-page").innerText(), "");
    }
    await click("رجوع");
    await about.waitFor();
  }
  await click("سياسة الخصوصية");
  await page.goBack();
  await about.waitFor();
  await click("رجوع");
  await page.locator(".account-page").waitFor();
}

async function checkGuestFaq(page) {
  const sections = page.locator(".account-faq-section");
  await sections.first().waitFor();
  assert.equal(await page.getByRole("group", { name: "الوجهة" }).count(), 0);
  assert.equal(await sections.locator("h2").count(), 4);
  assert.equal(await sections.getByRole("button", { expanded: false }).count(), 22);
  for (const section of await sections.all()) {
    const question = section.getByRole("button").first();
    await question.click();
    assert.equal(await question.getAttribute("aria-expanded"), "true");
    assert.ok((await section.getByRole("region").innerText()).trim());
  }
  await sections.getByRole("button", { name: /عدد الضيوف/ }).click();
  assert.deepEqual(await sections.locator("dt").allTextContents(), ["المنتجع", "الاستراحة", "الشاليه"]);
  assert.equal(await sections.getByRole("button", { expanded: true }).count(), 5);
  await sections.getByRole("button", { name: /كيف أستفيد من برنامج الولاء/ }).click();
  await page.getByText("اطّلع على شروط برنامج الولاء").click();
  await page.locator(".loyalty-terms[open] li").first().waitFor();
}

async function checkIllustratedTour(page, unit) {
  await page.locator(".stay-tour button").click();
  const frame = page.frameLocator("iframe.exploration-frame");
  const photo = frame.locator(".dt-image, .cm-image");
  await photo.waitFor();
  await photo.evaluate((img) => img.decode());
  const markers = frame.locator(".dt-label, .cm-marker");
  const count = await markers.count();
  assert.ok(count > 0, unit.name);
  for (let i = 0; i < count; i++) {
    const marker = markers.nth(i);
    await marker.click();
    assert.equal(await marker.getAttribute("aria-pressed"), "true", unit.name);
    assert.ok((await frame.locator(".dt-details, .cm-details").innerText()).trim(), unit.name);
  }
  await checkTypography(frame.locator("body"));
  await page.locator(".exploration-close").click();
  await page.locator("iframe.exploration-frame").waitFor({ state: "detached" });
}

async function checkServicePrices(scope, expected) {
  const prices = scope.locator(".service-price");
  assert.deepEqual(await prices.allTextContents(), expected);
  const styles = await prices.evaluateAll((nodes) =>
    nodes.map((node) => {
      const { color, fontWeight, fontSize, fontFamily } = getComputedStyle(node);
      return {
        color,
        fontWeight,
        fontSize,
        fontFamily,
        selected: !!node.closest('button[aria-pressed="true"]'),
      };
    }),
  );
  for (const style of styles) {
    assert.equal(style.color, style.selected ? "rgb(255, 255, 255)" : "rgb(20, 125, 137)");
    assert.match(style.fontFamily, /^Tajawal\b/);
    assert.equal(style.fontWeight, "700");
    assert.equal(style.fontSize, "15px");
  }
}

async function checkAddonPhoto(page, click, title) {
  const photo = page.getByRole("img", { name: title, exact: true });
  assert.equal(await photo.isVisible(), false);
  await click("عرض صورة " + title);
  await photo.waitFor();
  await photo.evaluate((image) => image.decode());
  const bounds = await photo.boundingBox();
  const bar = await page.locator(".view-addons .sticky-action").boundingBox();
  assert.ok(bounds.y + bounds.height <= bar.y, title);
  await click("إخفاء صورة " + title);
  await photo.waitFor({ state: "hidden" });
}

async function checkStayAndChaletExtras(page, click, id) {
  const hospitality = "الضيافة السعودية";
  const slide = "الزحليقة الهوائية الكبيرة";
  const towels = "روب ومناشف لشخص واحد";
  const essentials = [towels, "مجموعة مستلزمات الاستحمام"];
  const sections = ["باقة الضيافة"];
  if (id === 21) sections.push(slide);
  if (id === "chalet") {
    sections.push("الألعاب المائية", "الألعاب الترفيهية");
    essentials.push("تبخير الشاليه");
  }
  sections.push("الطلبات الإضافية");
  const triggers = page.locator(".view-addons .extras-trigger");
  const row = (name) => page.getByRole("article", { name, exact: true });
  const subtotal = page.locator(".view-addons .booking-price-action strong");
  assert.deepEqual(await triggers.locator("strong").allTextContents(), sections);
  assert.equal(await triggers.locator(".extras-heading svg").count(), sections.length);
  assert.equal(await triggers.locator(":scope > svg").count(), sections.length);
  assert.equal(await page.locator(".view-addons .extra-row:visible").count(), 0);
  assert.equal(await triggers.last().locator("small").innerText(), "مستلزمات وخدمات لراحتك أثناء الإقامة");

  async function open(title) {
    const before = await subtotal.allTextContents();
    await triggers.getByText(title, { exact: true }).click();
    assert.equal(await page.locator('.extras-trigger[aria-expanded="true"] strong').innerText(), title);
    assert.deepEqual(await subtotal.allTextContents(), before);
  }

  await open("باقة الضيافة");
  assert.equal(await row(hospitality).locator("summary").innerText(), "تفاصيل الباقة");
  assert.equal(await page.getByText("يمكنك الجمع بين باقات الضيافة", { exact: false }).count(), 0);
  if (id !== 21) await click("إضافة · " + hospitality);

  if (id === "chalet") {
    await open("الألعاب المائية");
    assert.equal(await row("باقة ألعاب مائية").locator("summary").innerText(), "ملاحظات");
    await open("الألعاب الترفيهية");
    const gamesBox = row("بوكس الألعاب");
    await gamesBox.waitFor();
    assert.equal((await gamesBox.innerText()).split("بوكس الألعاب").length - 1, 1);
    assert.equal(await gamesBox.locator("img, .addon-photo-toggle").count(), 0);
    assert.doesNotMatch(await page.locator(".addon-groups").innerText(), /طاولة/);
  } else if (id === 21) {
    await open(slide);
    const slideRow = row(slide);
    assert.equal(await triggers.nth(1).locator("small").innerText(), "إضافة ترفيهية للاستراحة");
    assert.equal(await page.getByText(slide, { exact: true }).count(), 1);
    await checkServicePrices(slideRow, ["450 ر.س"]);
    const photoToggle = await slideRow.locator(".addon-photo-toggle").boundingBox();
    const action = await slideRow.locator(".extra-row-main").boundingBox();
    assert.ok(photoToggle.y + photoToggle.height <= action.y);
    await checkAddonPhoto(page, click, "الزحليقة");
    assert.equal(await subtotal.count(), 0);
    await click("إضافة · " + slide);
    assert.equal(await slideRow.locator(".extra-quantity").count(), 0);
  }

  await open("الطلبات الإضافية");
  await row(towels).waitFor();
  await page.waitForFunction(() => {
    const group = document.querySelector(".view-addons .addon-groups");
    const footer = document.querySelector(".view-addons .sticky-action");
    return group && footer && group.getBoundingClientRect().bottom <= footer.getBoundingClientRect().top;
  });
  assert.deepEqual(
    await page.locator(".view-addons .extra-row-main strong:visible").allTextContents(),
    essentials,
  );
  if (id === "chalet") {
    assert.equal(await subtotal.innerText(), "59 ر.س");
    const incense = row("تبخير الشاليه");
    await incense.getByText("مشمول في باقتك مرة واحدة").waitFor();
    assert.equal(await incense.locator(".extra-price").innerText(), "20 ر.س لكل مرة إضافية");
    await click("إضافة كمية أخرى · تبخير الشاليه");
  } else if (id === 20) {
    for (const name of essentials) await click("إضافة · " + name);
    await click("زيادة كمية " + towels);
  }
  const services = id === 21 ? [[slide, 450]] : [[hospitality, 59]];
  if (id === "chalet") services.push(["تبخير الشاليه", 20]);
  if (id === 20) services.push([towels, 40], [essentials[1], 15]);
  const expected = services.reduce((sum, [, price]) => sum + price, 0);
  assert.equal(await subtotal.innerText(), expected + " ر.س");
  await click("مراجعة الحجز");
  const extras = page.locator('.price-breakdown [data-kind="addon"]');
  await extras.first().waitFor();
  assert.equal(await extras.count(), services.length);
  for (const [name, price] of services) {
    assert.equal(await extras.filter({ hasText: name }).locator("dd").innerText(), price + " ر.س");
  }
}

async function checkResortExtras(page, click) {
  const open = (title) => page.locator(".extras-trigger").getByText(title, { exact: true }).click();

  await open("الجلسات الخارجية");
  const seat = page.locator(".seating-option .extra-add").first();
  await seat.waitFor();
  assert.deepEqual(await page.locator(".seating-capacity-line").allTextContents(), ["شخصين", "شخصين"]);
  await seat.click();
  assert.equal(await page.locator(".seating-optional-label").innerText(), "إضافات اختيارية");
  await click("إضافة كيك وعصير مع الجلسة");
  assert.equal(await page.locator(".seating-total .service-price").innerText(), "470 ر.س");
  await seat.click();
  assert.equal(await page.locator(".seating-selected").count(), 0);
  await open("تجهيز طاولة الطعام");
  const setups = page.locator(".dining-setup");
  await checkServicePrices(setups, ["199 ر.س", "399 ر.س"]);
  const tops = await setups
    .locator(".service-price")
    .evaluateAll((nodes) => nodes.map((node) => node.getBoundingClientRect().top));
  assert.ok(Math.abs(tops[0] - tops[1]) < 2);
  const firstSetup = setups.getByRole("button").first();
  await firstSetup.click();
  assert.equal(await firstSetup.getAttribute("aria-pressed"), "true");
  await checkServicePrices(setups, ["199 ر.س", "399 ر.س"]);
  await firstSetup.click();
  const guests = page.locator(".dining-picker").getByRole("button", { name: "12", exact: true });
  await guests.click();
  await checkAddonPhoto(page, click, "طاولة الطعام");
  assert.equal(await guests.getAttribute("aria-pressed"), "true");
  await open("جلسة السينما");
  await checkAddonPhoto(page, click, "جلسة السينما");

  const subtotal = page.locator(".view-addons .booking-price-action strong");
  const essentials = "الطلبات الإضافية";
  await page.getByText("مستلزمات وخدمات لراحتك أثناء الإقامة", { exact: true }).waitFor();
  await open("باقات الضيافة");
  await click("إضافة · ضيافة الاسترخاء");
  await open(essentials);
  const towels = page.getByRole("article", { name: "روب ومناشف لشخص واحد" });
  await towels.getByText("مشمول في باقتك لشخصين").waitFor();
  await checkServicePrices(towels, ["20 ر.س"]);
  assert.equal(await towels.locator(".extra-price").innerText(), "20 ر.س لكل شخص إضافي");
  assert.equal(await page.locator(".included-label").count(), 2);
  assert.match(await subtotal.innerText(), /^75\s/);
  await click("إضافة كمية أخرى · روب ومناشف لشخص واحد");
  assert.match(await subtotal.innerText(), /^95\s/);
  await click("إزالة روب ومناشف لشخص واحد");
  assert.match(await subtotal.innerText(), /^75\s/);
  await open("باقات الضيافة");
  await click("زيادة كمية ضيافة الاسترخاء");
  await open(essentials);
  await towels.getByText("مشمول في باقتك لـ4 أشخاص").waitFor();
  await page.getByText("باقتك تشمل مجموعتين").waitFor();
  await open("باقات الضيافة");
  await click("إزالة ضيافة الاسترخاء");
  await click("إضافة · الضيافة العائلية");
  await open("الألعاب المائية");
  const hint = page.getByText("باقتك تشمل ألعابًا مائية", { exact: false });
  await hint.waitFor();
  const water = page.getByRole("article", { name: "باقة ألعاب مائية" });
  const notes = water.locator("summary");
  assert.equal(await notes.innerText(), "ملاحظات");
  await notes.click();
  await water.getByText("يُرجى المحافظة على الألعاب", { exact: false }).waitFor();
  await click("إضافة · باقة ألعاب مائية");
  assert.match(await subtotal.innerText(), /^135\s/);
  await open("الألعاب الترفيهية");
  await page.getByText("يُرجى المحافظة على الألعاب", { exact: false }).waitFor();
  await click("إضافة بوكس الألعاب");
  assert.match(await subtotal.innerText(), /^135\s/);
  await open("باقات الضيافة");
  await click("إزالة الضيافة العائلية");
  assert.match(await subtotal.innerText(), /^50\s/);
  await open("الألعاب المائية");
  await page.getByRole("button", { name: "إزالة باقة ألعاب مائية" }).waitFor();
  assert.equal(await hint.count(), 0);
  await open("الألعاب الترفيهية");
  await click("إضافة بوكس الألعاب");
  await checkAddonPhoto(page, click, "طاولة الألعاب");
  assert.match(await subtotal.innerText(), /^100\s/);
  await click("إضافة طاولة مع بوكس الألعاب");
  assert.match(await subtotal.innerText(), /^200\s/);
  await open(essentials);
  await towels.getByText("20 ر.س", { exact: true }).waitFor();
  assert.equal(await page.locator(".included-label").count(), 0);
  await click("إضافة · غرفة السائق");
  assert.match(await subtotal.innerText(), /^200\s/);
  const restaurant = page.locator('.view-addons [data-slot="accordion-item"]').last();
  const trigger = restaurant.locator(".extras-trigger");
  assert.equal(await trigger.locator("small").innerText(), "اطلب وجبتك من داخل كوخك");
  assert.equal(await trigger.getAttribute("aria-expanded"), "false");
  await trigger.click();
  const link = restaurant.getByRole("link", { name: "استعرض خدمات الإقامة", exact: true });
  await link.waitFor();
  assert.equal(await link.getAttribute("href"), "https://familydaystay.com/guest-services/");
  assert.equal(await link.getAttribute("target"), "_blank");
  const content = restaurant.locator('[data-slot="accordion-content"]');
  await content
    .getByText("سيصلك خلال إقامتك رابط لطلب وجباتك ومشروباتك من داخل كوخك.", { exact: true })
    .waitFor();
  assert.equal(await content.locator(".extra-row, .extra-price, button").count(), 0);
  assert.match(await subtotal.innerText(), /^200\s/);
  await click("مراجعة الحجز");
  await page.locator(".addon-list").waitFor();
  await page.reload();
  const rows = page.locator(".addon-list li");
  const driver = rows.filter({ hasText: "غرفة السائق" });
  await driver.waitFor();
  assert.equal(await rows.count(), 3);
  assert.match(await rows.filter({ hasText: "باقة ألعاب مائية" }).innerText(), /50 ر\.س/);
  assert.match(await rows.filter({ hasText: "طاولة مع بوكس الألعاب" }).innerText(), /150 ر\.س/);
  assert.match(await driver.innerText(), /حسب التوفر/);
  assert.equal(await driver.locator(".addon-review-price").innerText(), "مجانًا");
  const total = page.locator(".review-sticky-action .booking-price-action strong");
  const withDriver = await total.innerText();
  await driver.getByRole("button").click();
  await driver.waitFor({ state: "detached" });
  assert.equal(await total.innerText(), withDriver);
}

async function checkRestaurantGuide(detail) {
  const menu = await detail.locator(".guide-menu-list").innerText();
  assert.match(menu, /برجر لحم/);
  assert.doesNotMatch(menu, /مع الجبن/);
  assert.match(await detail.innerText(), /أوقات العمل[\s\S]+سيصلك رابط الطلب من المطعم أثناء إقامتك\./);
  assert.equal(await detail.locator('a[href*="/guest-services/"]').count(), 0);
  assert.equal(await detail.getByText("استعرض خدمات الإقامة").count(), 0);
  const categories = detail.locator(".restaurant-menu-categories button");
  assert.equal(await categories.count(), 6);
  const note = detail.getByText("تتوفر شواية في جميع الأكواخ", { exact: false });
  for (const category of await categories.all()) {
    const name = await category.innerText();
    await category.click();
    assert.equal(await note.isVisible(), name === "بوكسات الشواء", name);
  }
}

async function checkGuideGroups(page, expected) {
  const groups = page.locator(".guide-service-group");
  await groups.first().waitFor();
  assert.equal(await page.getByText("يمكنك اختيار بعض الخدمات", { exact: false }).count(), 0);
  const directory = await groups.evaluateAll((sections) =>
    sections.map((section) =>
      Array.from(section.querySelectorAll("h3, .guide-service-row strong"), (el) => el.textContent),
    ),
  );
  assert.deepEqual(directory, expected);
}

async function checkGuidePhoto(detail) {
  const intro = detail.locator(".guide-service-title p");
  const photo = detail.locator(".guide-content > img:first-child");
  assert.equal(await detail.locator(".addon-photo-toggle").count(), 0);
  await photo.waitFor();
  await photo.evaluate((image) => image.decode());
  const text = await intro.boundingBox();
  const image = await photo.boundingBox();
  assert.ok(text.y + text.height <= image.y);
}

async function checkResortGuide(page, click) {
  await checkGuideGroups(page, [
    ["الضيافة والمطعم", "باقات الضيافة", "المطعم"],
    ["التنسيقات والجلسات", "تنسيقات المناسبات", "الجلسات الخارجية", "تجهيز طاولة الطعام", "جلسة السينما"],
    ["خدمات الإقامة والترفيه", "الألعاب المائية", "الألعاب الترفيهية", "الطلبات الإضافية", "غرفة السائق"],
  ]);

  const detail = page.locator(".guide-service-selected");
  async function open(title) {
    if (await detail.isVisible()) await click("رجوع");
    await click(title);
    assert.equal(await detail.locator(".guide-service-title h3").innerText(), title);
  }

  await open("باقات الضيافة");
  assert.deepEqual(await detail.locator(".guide-item-name strong").allTextContents(), [
    "الضيافة السعودية",
    "ضيافة الاسترخاء",
    "الضيافة العائلية",
  ]);
  await open("المطعم");
  await checkRestaurantGuide(detail);
  await open("تنسيقات المناسبات");
  assert.equal(await detail.locator(".guide-item-name").count(), 6);
  await open("الجلسات الخارجية");
  await detail.getByText("جلسات لشخصين أو 4 أو 8 أو 12 شخصًا").waitFor();
  assert.equal(await detail.getByText("شخصين", { exact: true }).count(), 2);
  const extra = detail.locator(".guide-seating-extra");
  assert.equal(await extra.getByRole("heading").innerText(), "إضافات اختيارية");
  assert.equal(await extra.locator("strong").innerText(), "كيك وعصير مع الجلسة");
  assert.equal(await extra.locator(".service-price").innerText(), "170 ر.س");
  assert.equal(await extra.locator("button, a, summary").count(), 0);
  await open("تجهيز طاولة الطعام");
  await checkGuidePhoto(detail);
  await checkServicePrices(detail.locator("tbody tr").first(), ["199 ر.س", "399 ر.س"]);
  await detail.getByText("تجهيزات لـ 6 أو 12 أو 18 أو 24 أو 32 ضيفًا").waitFor();
  assert.deepEqual(await detail.locator("thead th").allTextContents(), [
    "عدد الضيوف",
    "بدون تنسيق",
    "مع تنسيق",
  ]);
  await open("جلسة السينما");
  await checkGuidePhoto(detail);
  await detail.getByText("المواعيد المتاحة", { exact: true }).waitFor();
  assert.match(await detail.innerText(), /من 7 مساءً إلى 10 مساءً\.?\s*\n\s*من 11 مساءً إلى 2 صباحًا/);
  for (const title of ["الألعاب المائية", "الألعاب الترفيهية"]) {
    await open(title);
    assert.doesNotMatch(await detail.innerText(), /المحافظة على الألعاب/);
  }
  await detail.getByText("بدون طاولة", { exact: true }).waitFor();
  await checkGuidePhoto(detail);
  await open("الطلبات الإضافية");
  await detail.getByText("مستلزمات وخدمات لراحتك أثناء الإقامة").waitFor();
  assert.deepEqual(await detail.locator(".guide-item-name strong").allTextContents(), [
    "روب ومناشف لشخص واحد",
    "مجموعة مستلزمات الاستحمام",
    "تبخير الكوخ",
    "حافظة كبيرة مع الثلج",
    "مرتبة أرضية إضافية",
  ]);
  await open("غرفة السائق");
  assert.match(await detail.innerText(), /مجانية حسب التوفر/);
}

async function checkHospitalityAndExtras(page, click, venue, leisureTitles) {
  const hospitality = "باقة الضيافة";
  const essentials = "الطلبات الإضافية";
  await checkGuideGroups(page, [
    ["الضيافة", hospitality],
    ["خدمات الإقامة والترفيه", ...leisureTitles, essentials],
  ]);
  const detail = page.locator(".guide-service-selected");
  await click(hospitality);
  const summary = detail.locator("summary");
  assert.equal(await summary.locator("strong").innerText(), "الضيافة السعودية");
  assert.equal(await detail.locator(".service-price").innerText(), "59 ر.س");
  await summary.click();
  await detail.locator(".guide-item-body").waitFor();
  assert.equal(await detail.locator(".guide-item-body li").count(), 4);
  await summary.click();
  await detail.locator(".guide-item-body").waitFor({ state: "hidden" });
  await click("رجوع");
  await click(essentials);
  assert.equal(
    await detail.locator(".guide-service-title p").innerText(),
    "مستلزمات وخدمات لراحتك أثناء الإقامة",
  );
  const names = ["روب ومناشف لشخص واحد", "مجموعة مستلزمات الاستحمام"];
  const prices = ["20 ر.س", "15 ر.س"];
  if (venue === "chalet") {
    names.push("تبخير الشاليه");
    prices.push("20 ر.س");
  }
  assert.deepEqual(await detail.locator(".guide-item-name strong").allTextContents(), names);
  assert.deepEqual(await detail.locator(".service-price").allTextContents(), prices);
  await click("رجوع");
}

async function checkStayGuide(page, click) {
  const slide = "الزحليقة الهوائية الكبيرة";
  await checkHospitalityAndExtras(page, click, "stay", [slide]);
  const detail = page.locator(".guide-service-selected");
  await click(slide);
  const header = detail.locator(".guide-service-title");
  assert.match(await header.innerText(), /الساحة الخارجية للقسم الثاني \(الدور العلوي\) فقط/);
  await checkServicePrices(header, ["450 ر.س"]);
  await checkGuidePhoto(detail);
  assert.match(await detail.getByRole("img", { name: slide }).getAttribute("src"), /\/stay-slide\.webp$/);
  assert.equal(await detail.locator(".extra-add").count(), 0);
}

async function checkChaletGuide(page, click) {
  const water = "الألعاب المائية";
  const games = "الألعاب الترفيهية";
  await checkHospitalityAndExtras(page, click, "chalet", [water, games]);
  const detail = page.locator(".guide-service-selected");
  await click(water);
  assert.match(await detail.innerText(), /باقة ألعاب مائية\s+50 ر\.س\s+تشمل 3 ألعاب مائية/);
  assert.doesNotMatch(await detail.innerText(), /المحافظة على الألعاب/);
  await click("رجوع");
  await click(games);
  assert.equal(await detail.locator(".guide-simple-item strong").innerText(), "بوكس الألعاب");
  assert.equal(await detail.locator("img").count(), 0);
  assert.equal(await detail.locator(".guide-inclusions li").count(), 6);
  assert.equal(await detail.locator(".service-price").innerText(), "50 ر.س");
  assert.doesNotMatch(await detail.innerText(), /المحافظة على الألعاب|طاولة/);
}

async function checkBookingSteps(page) {
  const steps = page.locator(".resort-booking-steps");
  const labels = steps.locator(".step-number + span");
  assert.deepEqual(await labels.allTextContents(), ["المكان", "الموعد والعروض", "الإضافات", "المراجعة"]);
  const fits = await steps.evaluate(async (row) => {
    await document.fonts.ready;
    const items = [...row.children];
    return (
      row.scrollWidth <= row.clientWidth &&
      items.every((item) => item.offsetTop === items[0].offsetTop && item.scrollWidth <= item.clientWidth)
    );
  });
  assert.ok(fits, "Booking steps must fit on one line");
}

async function checkCalendarHelp(page, click) {
  const calendar = page.locator(".cabin-date-step");
  const snapshot = () =>
    calendar.evaluate((root) => ({
      fields: [...root.querySelectorAll(".cabin-date-fields button")].map((button) => [
        button.innerText,
        button.getAttribute("aria-pressed"),
      ]),
      month: root.querySelector("button[data-day]").dataset.day,
      offer: root.querySelector(".pilot-offers-toggle").innerText,
      price: root.querySelector(".calendar-price-footer").innerText,
    }));
  const before = await snapshot();
  await click("المساعدة والتواصل");
  await page.locator(".support-faq").waitFor();
  assert.ok(await calendar.isHidden());
  await click("الأسئلة الشائعة");
  await page.locator(".account-faq-section").first().waitFor();
  await click("رجوع");
  await page.locator(".support-faq").waitFor();
  await page.goBack();
  await calendar.waitFor();
  assert.deepEqual(await snapshot(), before);
}

async function checkUnit(unit) {
  await visit("cabin/" + unit.id, unit.id === 2 ? 320 : 390, async (page, click) => {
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
    if (unit.property !== "stay") await checkIllustratedTour(page, unit);
    await click("اختيار الموعد والعروض");
    const days = page
      .locator('[data-slot="calendar"] button[data-day]:enabled:not([aria-disabled="true"])')
      .filter({ has: page.locator(".calendar-day-price") });
    await page.locator('[data-slot="calendar"]').waitFor();
    if ((await days.count()) < 3) await click("الشهر التالي");
    await days.nth(1).waitFor();
    await checkBookingSteps(page);
    const fields = await page.locator(".cabin-date-fields").boundingBox();
    const offers = await page.getByRole("button", { name: "استعراض العروض", exact: true }).boundingBox();
    const calendar = await page.locator(".fd-calendar").boundingBox();
    assert.ok(fields.y + fields.height <= offers.y && offers.y + offers.height <= calendar.y);
    for (const price of await days.locator(".calendar-day-price").allTextContents()) {
      assert.match(price, /^\d+(?:,\d{3})*(?:\.\d+)?$/);
    }
    const dates = await days.evaluateAll((nodes) =>
      nodes.slice(0, 2).map((n) => n.getAttribute("aria-label")),
    );
    for (const day of dates) {
      await click(day);
      if (unit.id === 21) await checkCalendarHelp(page, click);
    }
    await click("اختيار الإضافات");
    assert.equal(await page.locator(".view-addons .selection-summary h2").innerText(), unit.name);
    const sections = await page.locator(".view-addons .extras-trigger strong").allTextContents();
    if (unit.property === "resort") assert.deepEqual(sections.slice(-2), ["الطلبات الإضافية", "المطعم"]);
    else assert.ok(!sections.includes("المطعم"));
    if (unit.id === 1) {
      await checkResortExtras(page, click);
    } else if (unit.property === "stay" || unit.property === "chalet") {
      await checkStayAndChaletExtras(page, click, unit.id);
    } else await click("مراجعة الحجز");
    assert.equal(await page.locator(".view-review .selection-summary h2").innerText(), unit.name);
    await checkBookingSteps(page);
    assert.equal(await map.count(), 1);
    assert.equal(new URL(await map.getAttribute("href")).pathname, "/" + maps[unit.property]);
    if (unit.id === 1 || unit.id === 21) {
      await click("تسجيل الدخول والمتابعة");
      const dialog = page.getByRole("dialog");
      await checkLoginOptions(dialog);
      await click("إغلاق");
      await dialog.waitFor({ state: "hidden" });
      await page.getByRole("button", { name: "تسجيل الدخول والمتابعة" }).waitFor();
    }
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
  await visit("account", 320, checkAccount);
  await visit("account-info/privacy", 390, checkPrivacyNavigation);
  await visit("account-info/faq", 320, checkGuestFaq);
  await visit("services/resort", 390, checkResortGuide);
  await visit("services/stay", 390, checkStayGuide);
  await visit("services/chalet", 390, checkChaletGuide);
  await visit("availability/resort", 390, checkCabinComparison);
  await visit("availability/resort", 390, checkStorageScope);
  await checkDesktopPhotos(1366, 768);
  await checkDesktopPhotos(1920, 1080);
  for (const width of [1024, 1440]) await visit("home", width, checkDesktopOffers);
  for (const width of [320, 390, 1440]) await visit("home", width, checkSearch);
  for (let i = 0; i < units.length; i += 3) await Promise.all(units.slice(i, i + 3).map(checkUnit));
  console.log(
    "Passed sign-in options, profile, desktop photos and offers, search, sorting, filters, tours, restaurant menu, extras, back navigation and review for",
    units.length,
    "units.",
  );
} finally {
  await browser?.close();
  await server.close();
}
