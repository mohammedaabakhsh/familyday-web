import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createServer } from "vite";

const vite = await createServer({
  configFile: false,
  appType: "custom",
  logLevel: "error",
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false, ws: false },
});
try {
  const { BOOKING_ADDONS, getAllowedAddons, servicePhotos } = await vite.ssrLoadModule(
    "/app/services/booking-addons.ts",
  );
  const { changeAddon, EMPTY_ADDONS, addonLinePrice, includedUnits } = await vite.ssrLoadModule(
    "/app/services/addon-selection.ts",
  );
  const { readBookingDraft, DRAFT_TTL } = await vite.ssrLoadModule("/app/booking/booking-draft.ts");
  const { getResortPrice, getNightlyRate, calendarNightlyPrice } = await vite.ssrLoadModule(
    "/app/booking/resort-pricing.ts",
  );
  const { pickNightlyDate, parseDate } = await vite.ssrLoadModule("/app/booking/booking-dates.ts");
  const range = { from: parseDate("2026-12-20"), to: parseDate("2026-12-24") };
  const day = (n) => new Date(2026, 11, n);
  assert.deepEqual(pickNightlyDate(range, "arrival", day(21)), { from: day(21), to: range.to });
  assert.deepEqual(pickNightlyDate(range, "departure", day(23)), { from: range.from, to: day(23) });
  assert.deepEqual(pickNightlyDate(range, "departure", day(20)), range);
  assert.equal(pickNightlyDate(range, "arrival", day(24)).to, undefined);
  assert.equal(pickNightlyDate(range, null, day(19)).to, undefined);
  const { offerDepartureTime } = await vite.ssrLoadModule("/app/offers/resort-offers.ts");
  assert.equal(offerDepartureTime(false, 3), "12:00");
  for (const [extensionHours, checkoutLabel, extensionAmount] of [
    [0, "2 ليلًا", 0],
    [3, "5 صباحًا", 120],
    [8, "10 صباحًا", 320],
  ]) {
    const quote = getResortPrice(
      "2026-12-20",
      "2026-12-21",
      [],
      {},
      { cabinId: "1", offerId: "ten-hours", extensionHours },
    );
    assert.equal(
      offerDepartureTime(true, extensionHours),
      String(2 + extensionHours).padStart(2, "0") + ":00",
    );
    assert.equal(quote.checkoutLabel, checkoutLabel);
    assert.equal(quote.extensionAmount, extensionAmount);
    assert.equal(quote.total, 467.5 + extensionAmount);
  }
  const { policyFor, changePolicy } = await vite.ssrLoadModule("/app/stays/stay-policies.ts");
  const { guestFaq } = await vite.ssrLoadModule("/app/account/guest-faq.ts");
  const { stampGoal, stamps, loyaltyAnswer } = await vite.ssrLoadModule("/app/account/loyalty-policy.ts");
  const { whatsappLink } = await vite.ssrLoadModule("/app/contact-links.tsx");
  const faq = Object.values(guestFaq).flat();
  assert.deepEqual(stamps, [1, 2, 3]);
  assert.equal(stamps.length, stampGoal);
  assert.ok(faq.some((entry) => entry.answer === loyaltyAnswer));
  const message = "تعديل #12 & 3";
  assert.equal(whatsappLink("+966 50 123 4567"), "https://wa.me/966501234567");
  assert.equal(new URL(whatsappLink("+966 50 123 4567", message)).searchParams.get("text"), message);
  for (const venue of ["resort", "stay", "chalet"]) {
    const policy = policyFor(venue);
    const answerFor = (word) => policy.find((p) => p.question.includes(word)).answer;
    assert.match(answerFor("الدخول"), /12 ظهرًا/);
    assert.equal(answerFor("سماعات").startsWith("لا"), venue === "resort");
    assert.ok(answerFor("تعديل").includes(String(changePolicy.hours)));
    for (const word of ["تعديل", "إلغاء"])
      assert.equal(faq.find((item) => item.question.includes(word)).answer, answerFor(word));
  }
  const { changeAction } = await vite.ssrLoadModule("/app/account/member.ts");
  const reservation = { status: "upcoming", arrival: "2027-01-04T16:00:00+03:00", changes: 0 };
  const cutoff = Date.parse("2027-01-01T16:00:00+03:00");
  assert.equal(changeAction(reservation, 0, cutoff), "confirm");
  assert.equal(changeAction(reservation, 150, cutoff), "pay");
  assert.equal(changeAction(reservation, -150, cutoff), "contact");
  assert.equal(changeAction(reservation, 0, cutoff + 1), "contact");
  assert.equal(changeAction({ ...reservation, changes: 1 }, 0, cutoff), "contact");
  assert.equal(changeAction({ ...reservation, status: "cancelled" }, 0, cutoff), "contact");

  assert.deepEqual(Object.keys(guestFaq), [
    "الحجز والعروض",
    "المرافق والتجهيزات",
    "الخدمات الإضافية",
    "معلومات الإقامة",
  ]);
  const sections = Object.values(guestFaq);
  assert.deepEqual(
    sections.map((entries) => entries.length),
    [7, 6, 4, 5],
  );
  const questions = new Set();
  for (const { question, answer } of sections.flat()) {
    assert.ok(question.trim() && !questions.has(question), question);
    questions.add(question);
    const lines = typeof answer === "string" ? [answer] : Object.values(answer);
    assert.ok(lines.length && lines.every((line) => line.trim()), question);
  }
  const info = guestFaq["معلومات الإقامة"];
  assert.match(info[0].question, /الدخول والخروج/);
  assert.deepEqual(Object.keys(info[1].answer), ["المنتجع", "الاستراحة", "الشاليه"]);
  assert.match(
    info.find(({ question }) => question.includes("الحيوانات الأليفة")).answer,
    /يُمنع.*جميع الوجهات الثلاث/,
  );
  assert.equal(calendarNightlyPrice("1", "2026-12-06"), 850);
  assert.equal(calendarNightlyPrice("1", "2026-12-06", "ten-hours"), 467.5);
  assert.equal(calendarNightlyPrice("1", "2026-12-06", "midweek"), 680);
  assert.equal(calendarNightlyPrice("1", "2026-12-10", "midweek"), 850);
  const settings = JSON.parse(readFileSync("app/stay-offer.json", "utf8"));
  const firstRate = settings.firstSectionNightly,
    secondRate = settings.secondSectionNightly;
  for (const rate of [firstRate, secondRate, settings.demoNightly])
    assert.ok(Number.isFinite(rate) && rate > 0);
  const round = (value) => Math.round(value * 100) / 100;
  const combinedRate = round(firstRate + secondRate);
  const afterDiscount = (rate, pct) => round(rate - Math.round(rate * pct) / 100);
  const baseFor = (id) => (id === "20" ? firstRate : id === "21" ? secondRate : 850);
  assert.equal(getResortPrice("2026-02-30", "2026-03-04", [], {}, { cabinId: "1" }), null);
  assert.equal(calendarNightlyPrice("1", "2026-02-30"), null);
  assert.equal(calendarNightlyPrice("chalet", "2026-12-06"), 722.5);
  assert.equal(calendarNightlyPrice("12", "2026-12-06"), 850);
  const { stayQuote, sectionAvailability } = await vite.ssrLoadModule("/app/booking/stay-pricing.ts");
  const { getStayAvailability } = await vite.ssrLoadModule("/app/booking/availability.ts");
  const { eligibleCardOffers, getAccommodationCardPrice } = await vite.ssrLoadModule(
    "/app/booking/resort-price.tsx",
  );
  for (const [id, amount] of [
    ["1", 467.5],
    ["12", 467.5],
    ["13", 467.5],
    ["20", afterDiscount(firstRate, 25)],
    ["21", afterDiscount(secondRate, 25)],
    ["chalet", 722.5],
  ]) {
    const card = getAccommodationCardPrice(id);
    assert.equal(card.base, baseFor(id));
    assert.equal(card.amount, amount);
  }
  // A single offer must cover all nights. The departure day itself is excluded.
  for (const [id, start, end, amount] of [
    ["1", "2026-12-13", "2026-12-14", 467.5],
    ["1", "2026-12-13", "2026-12-15", 680],
    ["1", "2026-12-17", "2026-12-18", 722.5],
    ["1", "2026-12-18", "2026-12-19", 765],
    ["1", "2026-12-19", "2026-12-20", 680],
    ["1", "2026-12-17", "2026-12-19", 850],
    ["20", "2026-12-17", "2026-12-18", afterDiscount(firstRate, 10)],
    ["21", "2026-12-18", "2026-12-19", secondRate],
    ["chalet", "2026-12-17", "2026-12-19", 765],
    ["chalet", "2026-12-18", "2026-12-20", 850],
  ]) {
    assert.deepEqual(getAccommodationCardPrice(id, start, end), { base: baseFor(id), amount });
  }
  assert.deepEqual(eligibleCardOffers("20", "2026-12-18", "2026-12-19"), []);
  assert.deepEqual(
    eligibleCardOffers("chalet", "2026-12-17", "2026-12-19").map((o) => o.id),
    ["chalet-weekend"],
  );
  const inventory = {
    connection: "connected",
    stays: [
      { id: "1", status: "available" },
      { id: "2", status: "unavailable" },
    ],
  };
  assert.deepEqual(
    ["1", "2", "3"].map((id) => getStayAvailability(id, inventory)),
    ["available", "unavailable", "unknown"],
  );
  assert.equal(getStayAvailability("1", { ...inventory, connection: "error" }), "unknown");
  assert.equal(getStayAvailability("1", { ...inventory, connection: "not_configured" }), "unknown");
  assert.deepEqual(
    eligibleCardOffers("1", "2026-12-06", "2026-12-07").map((o) => o.id),
    ["ten-hours", "midweek"],
  );
  assert.deepEqual(
    eligibleCardOffers("1", "2026-12-06", "2026-12-08").map((o) => o.id),
    ["midweek"],
  );
  assert.deepEqual(
    eligibleCardOffers("1", "2026-12-12", "2026-12-13").map((o) => o.id),
    ["midweek"],
  );
  assert.deepEqual(
    eligibleCardOffers("1", "2026-12-11", "2026-12-12").map((o) => o.id),
    ["friday"],
  );
  assert.deepEqual(
    eligibleCardOffers("20", "2026-12-06", "2026-12-07").map((o) => o.id),
    ["stay-midweek"],
  );
  assert.equal(
    getResortPrice("2026-12-06", "2026-12-07", [], {}, { cabinId: "1", offerId: "midweek" }).total,
    680,
  );
  assert.equal(calendarNightlyPrice("1", "2026-12-10", "thursday"), 722.5);
  assert.equal(calendarNightlyPrice("1", "2026-12-11", "friday"), 765);
  assert.deepEqual(
    eligibleCardOffers("1", "2026-12-10", "2026-12-11").map((o) => o.id),
    ["thursday"],
  );
  assert.deepEqual(eligibleCardOffers("1", "2026-12-10", "2026-12-12"), []);
  assert.equal(stayQuote("20", "2026-12-10", "2026-12-11").amount, afterDiscount(firstRate, 10));
  assert.equal(stayQuote("21", "2026-12-10", "2026-12-11").amount, afterDiscount(secondRate, 10));
  assert.equal(stayQuote("chalet", "2026-12-10", "2026-12-12").amount, 1530);
  assert.equal(
    getResortPrice("2026-12-10", "2026-12-11", [], {}, { cabinId: "20", otherOfferId: null }).total,
    firstRate,
  );
  assert.equal(
    getResortPrice("2026-12-10", "2026-12-11", [], {}, { cabinId: "20", otherOfferId: "stay-thursday" })
      .total,
    afterDiscount(firstRate, 10),
  );
  assert.ok(
    getResortPrice("2026-12-10", "2026-12-11", [], {}, { cabinId: "20", otherOfferId: "stay-midweek" })
      .offerIssue,
  );
  assert.equal(
    getResortPrice("2026-12-10", "2026-12-12", [], {}, { cabinId: "chalet", otherOfferId: "chalet-weekend" })
      .total,
    1530,
  );
  assert.equal(
    getResortPrice("2026-12-10", "2026-12-12", [], {}, { cabinId: "chalet", otherOfferId: null }).total,
    1700,
  );
  assert.equal(
    getResortPrice("2026-12-10", "2026-12-11", [], {}, { cabinId: "20", otherOfferId: "chalet-weekend" })
      .total,
    firstRate,
  );
  const rates = {
    firstSectionNightly: 400,
    secondSectionNightly: 450,
    bothSectionsNightly: 700,
    firstOfferNight: "2027-01-01",
    lastOfferNight: "2027-01-02",
  };
  assert.deepEqual(stayQuote("both", "2026-12-31", "2027-01-04", rates), {
    original: 3400,
    savings: 300,
    amount: 3100,
  });
  assert.equal(stayQuote("both", "2027-01-03", "2027-01-04", rates).amount, 850);
  assert.equal(stayQuote("20", "2027-01-01", "2027-01-02", rates).amount, 400);
  assert.equal(stayQuote("both", "2027-01-01", "2027-01-02", { ...rates, firstSectionNightly: null }), null);
  for (const [id, rate] of [
    ["20", firstRate],
    ["21", secondRate],
    ["both", combinedRate],
    ["chalet", 850],
  ]) {
    assert.equal(getNightlyRate(id), rate);
    const price = getResortPrice("2026-12-06", "2026-12-08", [], {}, { cabinId: id, offerId: "midweek" });
    assert.equal(
      price.total,
      id === "both"
        ? stayQuote(id, "2026-12-06", "2026-12-08").amount
        : id === "chalet"
          ? 1445
          : afterDiscount(round(rate * 2), 25),
    );
    assert.equal(price.offer, null);
    assert.equal(price.preview, true);
  }
  for (const [first, second, expected] of [
    ["available", "available", "available"],
    ["available", "unknown", "unknown"],
    ["unknown", "unavailable", "unavailable"],
  ]) {
    assert.equal(
      sectionAvailability("both", {
        connection: "connected",
        stays: [
          { id: "20", status: first },
          { id: "21", status: second },
        ],
      }),
      expected,
    );
  }
  const { readRoute, routeHash, isBookingStep } = await vite.ssrLoadModule(
    "/app/booking/booking-navigation.ts",
  );
  for (const resume of [undefined, "review", "cabin"]) {
    assert.deepEqual(readRoute(routeHash("dates", "1", resume), "departure"), {
      screen: "dates",
      id: "1",
      resume,
      field: "departure",
    });
  }
  assert.equal(readRoute("#dates/1/other", "invalid").resume, undefined);
  assert.deepEqual(readRoute(routeHash("account-info", "faq")), { screen: "account-info", id: "faq" });
  assert.ok(!isBookingStep("account-info"));
  assert.equal(readRoute("#dates/1", "invalid").field, undefined);
  assert.deepEqual(readRoute("#addons/12"), { screen: "addons", id: "12" });
  assert.ok(isBookingStep("dates"));
  assert.ok(!isBookingStep("services"));
  const catalog = new Map(BOOKING_ADDONS.map((item) => [item.id, item]));
  assert.equal(catalog.size, BOOKING_ADDONS.length, "Unique booking addon IDs");
  for (const item of BOOKING_ADDONS) {
    for (const [id, quantity] of Object.entries(item.included ?? {})) {
      assert.equal(catalog.get(id)?.property, item.property, item.id + " includes " + id);
      assert.ok(Number.isInteger(quantity) && quantity > 0, item.id + " quantity for " + id);
    }
  }
  let selection = EMPTY_ADDONS;
  function choose(id, count = 1) {
    assert.ok(catalog.has(id), id);
    selection = changeAddon(selection, catalog.get(id), count);
  }
  function checkExtras(expected, cabinId = "1") {
    const items = selection.ids.map((id) => catalog.get(id));
    const included = includedUnits(items, selection.quantities);
    const review = items.reduce((sum, item) => sum + addonLinePrice(item, selection.quantities, included), 0);
    const price = getResortPrice("2026-11-22", "2026-11-24", items, selection.quantities, {
      cabinId,
      otherOfferId: null,
    });
    assert.equal(review, expected, "review line prices");
    assert.equal(price.extrasAmount, expected, "booking subtotal");
    assert.equal(price.total, price.baseStayAmount + expected);
  }

  choose("saudi-hospitality");
  choose("ice-box");
  const oneNight = getResortPrice(
    "2026-11-22",
    "2026-11-23",
    selection.ids.map((id) => catalog.get(id)),
    selection.quantities,
    { cabinId: "1" },
  );
  assert.deepEqual([oneNight.stayAmount, oneNight.extrasAmount, oneNight.total], [850, 84, 934]);
  const twoNights = getResortPrice(
    "2026-11-22",
    "2026-11-24",
    selection.ids.map((id) => catalog.get(id)),
    selection.quantities,
    { cabinId: "1" },
  );
  assert.deepEqual([twoNights.stayAmount, twoNights.extrasAmount, twoNights.total], [1700, 84, 1784]);
  choose("ice-box", 0);
  checkExtras(59);
  choose("saudi-hospitality", 0);
  checkExtras(0);

  choose("tent");
  choose("seating-cake");
  choose("seating-8");
  assert.deepEqual([...selection.ids].sort(), ["seating-8", "seating-cake"]);
  choose("seating-8", 0);
  assert.deepEqual(selection.ids, []);
  choose("dining-6-plain");
  choose("dining-12-decorated");
  assert.deepEqual(selection.ids, ["dining-12-decorated"]);
  choose("cinema-early");
  choose("cinema-late");
  assert.deepEqual(selection.ids, ["dining-12-decorated", "cinema-late"]);

  selection = EMPTY_ADDONS;
  choose("driver-room");
  checkExtras(0);
  choose("resort-water");
  choose("games-box");
  checkExtras(100);
  choose("games-table");
  assert.deepEqual(selection.ids, ["driver-room", "resort-water", "games-table"]);
  checkExtras(200);
  choose("games-box");
  choose("family-hospitality");
  checkExtras(135); // The family package already covers the games box.

  selection = EMPTY_ADDONS;
  choose("ice-box", 2);
  checkExtras(50);
  choose("family-hospitality");
  checkExtras(110); // One of the two coolers is already in the package.
  choose("family-hospitality", 2);
  assert.ok(!selection.ids.includes("ice-box"));
  checkExtras(170);
  choose("saudi-hospitality", 2);
  choose("relaxation-hospitality");
  checkExtras(363);
  choose("ice-box"); // An additional cooler explicitly ordered after the package.
  checkExtras(388);
  choose("family-hospitality", 0);
  checkExtras(218);

  selection = EMPTY_ADDONS;
  choose("decor-complete");
  choose("cinema-late");
  choose("games-table");
  checkExtras(1750);
  choose("decor-rose");
  assert.deepEqual(selection.ids, ["decor-rose"]);
  checkExtras(120);
  choose("cinema-late");
  checkExtras(270);

  const draft = JSON.stringify({
    version: 1,
    savedAt: 1000,
    selectedKey: "1",
    from: "2026-11-22",
    to: "2026-11-24",
    addons: ["hospitality-complete", "decor", "extra-bed", "ice-box", "ice-box", "unknown", "water-game"],
    addonQuantities: { "ice-box": 2 },
  });
  const recovered = readBookingDraft(draft, "2026-11-18", 1100);
  assert.deepEqual(recovered.addons, ["ice-box"]);
  assert.deepEqual(recovered.addonQuantities, { "ice-box": 2 });
  assert.equal(recovered.from, "2026-11-22");

  const restore = (selectedKey, otherOfferId, changes = {}, now = 1100) =>
    readBookingDraft(
      JSON.stringify({
        version: 1,
        savedAt: 1000,
        selectedKey,
        offerCabinId: selectedKey,
        otherOfferId,
        from: "2026-12-13",
        to: "2026-12-14",
        addons: ["water-game", "ice-box", "water-game"],
        addonQuantities: { "ice-box": 2 },
        resortExtensionHours: 4,
        ...changes,
      }),
      "2026-12-11",
      now,
    );
  const resortExtras = ["games-box", "games-table", "resort-water", "driver-room"];
  assert.deepEqual(restore("1", null, { addons: [...resortExtras, "bbq-chicken-coal", "ice-box"] }).addons, [
    "games-box",
    "resort-water",
    "driver-room",
    "ice-box",
  ]);
  assert.deepEqual(restore("21", null, { addons: resortExtras }).addons, []);
  const upper = restore("21", "stay-midweek");
  assert.deepEqual(upper.addons, ["water-game"]);
  assert.deepEqual(upper.addonQuantities, {});
  assert.equal(upper.otherOfferId, "stay-midweek");
  assert.equal(upper.offerCabinId, "21");
  assert.equal(upper.resortExtensionHours, 0);
  assert.deepEqual(restore("20", "stay-midweek").addons, []);
  const chaletDraft = restore("chalet", "chalet-midweek");
  assert.deepEqual(chaletDraft.addons, []);
  assert.equal(chaletDraft.otherOfferId, "chalet-midweek");
  assert.equal(chaletDraft.to, "2026-12-14");
  assert.equal(restore("21", "chalet-midweek").otherOfferId, null);
  assert.equal(restore("21", "stay-midweek", { offerCabinId: "20" }).otherOfferId, null);
  assert.equal(restore("chalet", "chalet-midweek", { from: "2026-12-10" }).otherOfferId, null);
  const stale = restore("21", null, { from: "2026-12-10" });
  assert.equal(stale.from, "");
  assert.deepEqual(stale.addons, []);
  assert.deepEqual(stale.addonQuantities, {});
  assert.equal(restore("21", null, {}, 1000 + DRAFT_TTL), null);
  assert.equal(restore("unknown", null), null);
  const shortStay = restore("1", null, { resortOfferId: "ten-hours" });
  assert.equal(shortStay.resortExtensionHours, 4);
  assert.equal(shortStay.resortOfferId, "ten-hours");
  // A saved price is only valid for the selected unit and the full date range.
  for (const [unit, plan] of [
    ["chalet", "chalet-midweek"],
    ["21", "stay-midweek"],
    ["1", "midweek"],
  ]) {
    const invalid = restore(unit, plan, { resortOfferId: plan, to: "2026-12-18" });
    assert.equal(invalid.to, "2026-12-18");
    assert.equal(invalid.offerCabinId, null);
    assert.equal(invalid.otherOfferId, null);
    assert.equal(invalid.resortOfferId, null);
    assert.equal(invalid.resortExtensionHours, 0);
  }
  const extendedRange = restore("1", null, { resortOfferId: "ten-hours", to: "2026-12-15" });
  assert.equal(extendedRange.resortOfferId, null);
  assert.equal(extendedRange.resortExtensionHours, 0);

  const units = JSON.parse(readFileSync("app/stays/cabins.json", "utf8"));
  const cabins = units.filter((c) => c.property === "resort");
  const { chalet, chaletGroundFloor, chaletUpperFloor, chaletIndependentMajlis } =
    await vite.ssrLoadModule("/app/stays/chalet-data.ts");
  const { stayHighlights, stayFacts } = await vite.ssrLoadModule("/app/stays/stay-summary.ts");
  const { stayNotes, connectedCapacity } = await vite.ssrLoadModule("/app/stays/stay-policies.ts");
  const stays = [...units, chalet];
  assert.equal(
    cabins.filter((c) => c.connectingDoor).reduce((sum, c) => sum + c.capacity, 0),
    connectedCapacity,
  );
  assert.equal(
    new Set(units.filter((c) => c.property === "stay").map((c) => c.capacity)).size,
    1,
    "Shared FAQ capacity for both sections",
  );
  // Cover each arrival weekday and 1–8 nights for every bookable unit.
  const dateKey = (i) => new Date(Date.UTC(2026, 11, 6 + i)).toISOString().slice(0, 10);
  for (const unit of stays) {
    const id = unit.property === "chalet" ? "chalet" : String(unit.id);
    for (let start = 0; start < 7; start++)
      for (let nights = 1; nights <= 8; nights++) {
        const from = dateKey(start),
          to = dateKey(start + nights);
        const offers = eligibleCardOffers(id, from, to);
        const [best] = offers.sort((a, b) => b.discount - a.discount);
        const card = getAccommodationCardPrice(id, from, to);
        const context =
          unit.property === "resort"
            ? { cabinId: id, offerId: best?.id ?? null }
            : { cabinId: id, otherOfferId: best?.id ?? null };
        const review = getResortPrice(from, to, [], {}, context);
        assert.equal(review.offerIssue, null, unit.name);
        assert.equal(card.amount, afterDiscount(card.base, best?.discount ?? 0), unit.name);
        assert.equal(review.total, afterDiscount(round(card.base * nights), best?.discount ?? 0), unit.name);
        assert.equal(review.nights, nights);
      }
  }
  assert.deepEqual(Object.keys(stayHighlights).sort(), stays.map((unit) => String(unit.id)).sort());
  for (const unit of stays) {
    assert.equal(new Set(unit.highlights).size, unit.highlights.length, unit.name);
    const highlights = stayHighlights[unit.id];
    assert.equal(highlights.length, unit.highlights.length, unit.name);
    if ([4, 13, 5, 6, 7, 8].includes(unit.id)) {
      assert.equal(highlights.length, 0, unit.name);
      assert.equal(unit.stayFeatures[0], "واي فاي مجاني", unit.name);
    } else {
      assert.ok(highlights.length >= 1 && highlights.length <= 2, unit.name);
    }
    for (const { icon, label, detail } of highlights) {
      assert.ok(icon && label.trim(), unit.name);
      assert.doesNotMatch([label, detail].join(" "), /شواية|جلسة خارجية|غرفة سائق/);
    }
    assert.equal(stayFacts(unit).length, 3, unit.name);
    assert.equal(stayNotes(unit).join(" ").match(/إشراف/g)?.length, 1, unit.name);
    assert.equal(unit.images.length, 2, unit.name);
    assert.equal(new Set(unit.images).size, 2, unit.name);
    assert.equal(unit.images.length, unit.imageLabels.length, unit.name);
  }
  assert.deepEqual(stayHighlights[1], stayHighlights[12]);
  assert.deepEqual(stayHighlights[4], stayHighlights[13]);
  assert.match(stayHighlights[1][1].detail, /جاكوزي في المسبح/);
  assert.match(stayHighlights[10][1].detail, /جاكوزي في غرفة النوم/);
  for (const section of units.filter((c) => c.property === "stay")) {
    assert.equal(section.bathrooms, 4);
    assert.ok(section.indoor.includes("3 حمامات داخلية") && section.outdoor.includes("حمام خارجي"));
    assert.equal(
      section.outdoorNotes.some((note) => /الزحليقة.*برسوم إضافية/.test(note)),
      section.id === 21,
    );
  }
  assert.deepEqual([chalet.capacity, chalet.rooms, chalet.bathrooms], [15, 2, 3]);
  assert.ok(
    chalet.images.every(
      (image) => image.startsWith("/assets/imgs/chalet/chalet_") && existsSync("public" + image),
    ),
  );
  assert.ok(existsSync("public" + chalet.tourUrl.split("?")[0]));
  for (const file of [
    "stays/cabins.json",
    "stays/chalet-data.ts",
    "stays/guide-reference.json",
    "services/guest-service-guide.json",
    "services/booking-addons.ts",
    "services/resort-service-catalog.json",
  ]) {
    const source = readFileSync("app/" + file, "utf8");
    assert.ok(!source.includes("familydaystay.com"), file + " must not load the guide site");
    for (const [, asset] of source.matchAll(/"(\/assets\/[^"?\s]+)(?:\?[^"\s]*)?"/g))
      assert.ok(existsSync("public" + asset), asset);
  }
  const { map } = JSON.parse(readFileSync("app/stays/guide-reference.json", "utf8"));
  assert.deepEqual(
    map.locations.map((point) => point.cabinId).sort((a, b) => a - b),
    cabins.map((c) => c.id).sort((a, b) => a - b),
    "One map marker per resort unit",
  );
  const packages = JSON.parse(readFileSync("app/services/resort-service-catalog.json", "utf8"));
  function checkPhotos(value) {
    if (!value || typeof value !== "object") return;
    if (Array.isArray(value.photos)) assert.ok(value.photos.length <= 2);
    Object.values(value).forEach(checkPhotos);
  }
  checkPhotos(packages);
  assert.ok(chalet.outdoor.includes("مسبح أطفال بعمق 60 سم"));
  assert.ok(chaletGroundFloor.some((item) => item.includes("سريرين مفردين")));
  assert.ok(chaletUpperFloor.some((item) => item.includes("سرير مزدوج")));
  assert.ok(chaletIndependentMajlis.includes("مدخل خاص"));
  const chaletExtras = getAllowedAddons("chalet", "chalet");
  assert.deepEqual(
    chaletExtras.map(({ id, group, title, price }) => [id, group, title, price]),
    [
      ["chalet-saudi-hospitality", "hospitality", "الضيافة السعودية", 59],
      ["chalet-water", "water", "باقة ألعاب مائية", 50],
      ["chalet-games-box", "games", "بوكس الألعاب", 50],
      ["chalet-towels", "essentials", "روب ومناشف لشخص واحد", 20],
      ["chalet-bath-kit", "essentials", "مجموعة مستلزمات الاستحمام", 15],
      ["chalet-incense", "essentials", "تبخير الشاليه", 20],
    ],
  );
  const chaletGames = ["chalet-water", "chalet-games-box"];
  const restored = restore("chalet", "chalet-midweek", {
    addons: [...chaletGames, "water-game", ...resortExtras],
  });
  assert.deepEqual(restored.addons, chaletGames);
  const chaletTotal = (ids) =>
    getResortPrice(
      restored.from,
      restored.to,
      ids.map((id) => catalog.get(id)),
      {},
      { cabinId: "chalet", otherOfferId: restored.otherOfferId },
    ).total;
  assert.equal(chaletTotal(restored.addons), 822.5);
  selection = { ids: restored.addons, quantities: restored.addonQuantities };
  choose("chalet-water", 0);
  assert.equal(chaletTotal(selection.ids), 772.5);
  const chaletIds = chaletExtras.map((item) => item.id);
  assert.deepEqual(restore("21", null, { addons: chaletIds }).addons, []);
  assert.deepEqual(restore("1", null, { addons: chaletIds }).addons, []);

  selection = EMPTY_ADDONS;
  choose("chalet-incense");
  choose("chalet-saudi-hospitality");
  assert.deepEqual(selection.ids, ["chalet-saudi-hospitality"]);
  checkExtras(59, "chalet");
  choose("chalet-incense");
  checkExtras(79, "chalet");
  choose("chalet-saudi-hospitality", 2);
  assert.ok(!selection.ids.includes("chalet-incense"));
  choose("chalet-incense");
  choose("chalet-towels", 2);
  choose("chalet-bath-kit", 3);
  const savedChalet = restore("chalet", null, {
    addons: [...selection.ids, "incense", "stay-towels"],
    addonQuantities: selection.quantities,
  });
  assert.deepEqual(savedChalet.addons, selection.ids);
  assert.deepEqual(savedChalet.addonQuantities, selection.quantities);
  selection = { ids: savedChalet.addons, quantities: savedChalet.addonQuantities };
  checkExtras(223, "chalet");
  assert.deepEqual(
    cabins.map((c) => c.id),
    [1, 12, 2, 3, 4, 13, 5, 6, 7, 8, 10, 9],
  );
  assert.deepEqual(
    cabins.filter((c) => c.tourUrl.includes("/dome-tour/")).map((c) => c.id),
    [1, 12],
  );
  for (const unit of cabins) {
    assert.ok(unit.stayFeatures.includes("غرفة سائق خارجية متاحة حسب التوفر"), unit.name);
    assert.ok(unit.indoor.includes("غرفة النوم الرئيسية بسرير مزدوج"), unit.name);
    if (unit.rooms === 2) assert.ok(unit.indoor.includes("غرفة النوم الثانية بسريرين مفردين"), unit.name);
    assert.equal(unit.outdoor.at(-1), "شواية", unit.name);
    assert.ok(
      unit.outdoor.some((fact) => fact.includes("140 سم")),
      unit.name,
    );
    assert.ok(
      unit.indoor.some((fact) => fact.includes("حمام")),
      unit.name,
    );
    assert.ok(
      unit.images.every((path) => path.startsWith("/assets/imgs/resort/") && existsSync("public" + path)),
      unit.name,
    );
    assert.ok(unit.imageLabels.every(Boolean), unit.name);
    assert.ok(
      unit.tourUrl.startsWith("/assets/site/visuals/") && existsSync("public" + unit.tourUrl.split("?")[0]),
      unit.name,
    );
    assert.equal(Boolean(unit.connectingDoor), [3, 9].includes(unit.id));
    if ([1, 12].includes(unit.id)) {
      assert.deepEqual([unit.capacity, unit.rooms, unit.bathrooms], [2, 1, 1], unit.name);
      assert.ok(unit.indoor.includes("صالة داخلية مدمجة مع غرفة النوم"), unit.name);
      assert.ok(
        unit.indoor.some((item) => item.includes("بانيو") && item.includes("غرفة النوم")),
        unit.name,
      );
      assert.ok(
        unit.outdoor.some((item) => /مسبح خاص.*جاكوزي.*7 × 4 م.*عمق 140 سم/.test(item)),
        unit.name,
      );
    }
  }
  for (const id of ["12", "13"]) {
    assert.equal(getNightlyRate(id), 850, "uniform demo rate for both duplicate cabins");
    const price = getResortPrice(
      "2026-11-22",
      "2026-11-24",
      [catalog.get("ice-box")],
      {},
      { cabinId: id, offerId: "midweek" },
    );
    assert.equal(price.nightlyRate, 850);
    assert.equal(price.stayAmount, 1360);
    assert.equal(price.total, 1385);
    assert.equal(price.extrasAmount, 25);
    assert.equal(price.offer.id, "midweek");
  }
  const guide = JSON.parse(readFileSync("app/services/guest-service-guide.json", "utf8"));
  const essentials = (items) => items.filter((item) => item.group === "essentials").map((item) => item.id);
  assert.deepEqual(essentials(getAllowedAddons("resort")), [
    "towels",
    "bath-kit",
    "incense",
    "ice-box",
    "floor-mattress",
    "driver-room",
  ]);
  const sharedExtras = getAllowedAddons("stay", "20");
  assert.deepEqual(essentials(sharedExtras), ["stay-towels", "stay-bath-kit"]);
  assert.deepEqual(
    sharedExtras.map(({ id, title, price }) => [id, title, price]),
    [
      ["stay-saudi-hospitality", "الضيافة السعودية", 59],
      ["stay-towels", "روب ومناشف لشخص واحد", 20],
      ["stay-bath-kit", "مجموعة مستلزمات الاستحمام", 15],
    ],
  );
  assert.deepEqual(catalog.get("stay-saudi-hospitality").details, catalog.get("saudi-hospitality").details);
  const upperExtras = getAllowedAddons("stay", "21");
  assert.deepEqual(upperExtras, getAllowedAddons("stay", "both"));
  assert.deepEqual(upperExtras, getAllowedAddons("stay", "20", "21"));
  assert.deepEqual(upperExtras, getAllowedAddons("stay", "21", "20"));
  assert.deepEqual(sharedExtras, getAllowedAddons("stay", "20", "20"));
  for (const row of packages.dining.prices) {
    for (const setup of ["plain", "decorated"]) {
      assert.equal(catalog.get(`dining-${row.capacity}-${setup}`).price, row[setup]);
    }
  }
  for (const seat of packages.seating) assert.equal(catalog.get(seat.id).price, seat.price);
  assert.equal(catalog.get("seating-cake").price, packages.seatingCake.price);
  const slide = catalog.get("water-game");
  assert.deepEqual(upperExtras, [sharedExtras[0], slide, ...sharedExtras.slice(1)]);
  assert.equal(slide.price, 450);
  assert.equal(slide.description, undefined);
  assert.equal(slide.image, guide.staySlide.image);
  assert.equal(servicePhotos.slide.src, slide.image);
  assert.equal(servicePhotos.dining.src, guide.diningImage);
  for (const type of ["cinema", "games"]) assert.equal(servicePhotos[type].src, packages.leisure[type].image);
  assert.equal(catalog.get("chalet-games-box").note, guide.notes.games);
  assert.deepEqual(catalog.get("resort-water").details, [guide.notes.games]);
  assert.equal(slide.title, guide.staySlide.title);
  assert.equal(slide.price, guide.staySlide.price);

  selection = EMPTY_ADDONS;
  const counts = { "stay-saudi-hospitality": 2, "stay-towels": 3, "stay-bath-kit": 4 };
  for (const [id, count] of Object.entries(counts)) choose(id, count);
  choose("water-game", 2);
  assert.deepEqual(selection.ids, [...Object.keys(counts), "water-game"]);
  assert.deepEqual(selection.quantities, counts);
  const stayDraft = {
    addons: [...selection.ids, "water-game", "towels"],
    addonQuantities: { ...counts, "water-game": 2, towels: 3 },
  };
  for (const [cabinId, expected] of [
    ["20", 238],
    ["21", 688],
  ]) {
    const saved = restore(cabinId, "stay-midweek", stayDraft);
    assert.deepEqual(saved.addonQuantities, counts);
    const items = saved.addons.map((id) => catalog.get(id));
    const quote = getResortPrice(saved.from, saved.to, items, saved.addonQuantities, {
      cabinId,
      otherOfferId: saved.otherOfferId,
    });
    assert.equal(quote.extrasAmount, expected);
    assert.equal(quote.total, quote.stayAmount + expected);
  }

  assert.ok(guide.notes.driver.includes("حسب التوفر"));
  assert.equal(catalog.get("driver-room").price, 0);
  assert.equal(catalog.get("driver-room").group, "essentials");
  assert.equal(catalog.get("cinema-early").group, "cinema");
  for (const id of ["games-box", "games-table"]) assert.equal(catalog.get(id).group, "games");
  for (const key of ["title", "price", "description", "details", "detailsLabel"])
    assert.deepEqual(catalog.get("resort-water")[key], catalog.get("chalet-water")[key]);
  const menu = guide.menu.flatMap((group) => group.items);
  assert.equal(menu.length, 47);
  for (const item of menu) {
    assert.ok(item.price > 0, item.name);
    assert.ok(!("bookingId" in item || "cheesePrice" in item), item.name);
  }
  assert.deepEqual(
    menu.filter((item) => item.name.includes("بوكس الشواء")).map((item) => item.price),
    [85, 120],
  );
  assert.ok(!BOOKING_ADDONS.some((item) => item.id.startsWith("bbq-")));
  const { leisure } = packages;
  assert.equal(leisure.games.contents.length, 6);
  assert.deepEqual(catalog.get("games-table").details, leisure.games.contents);
  console.log("Booking selections, guide prices, cabin specifications, and legacy drafts passed.");
} finally {
  await vite.close();
}
