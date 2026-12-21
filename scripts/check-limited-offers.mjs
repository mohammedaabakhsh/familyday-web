import assert from "node:assert/strict";
import { createServer } from "vite";

const vite = await createServer({
  configFile: false,
  appType: "custom",
  optimizeDeps: { noDiscovery: true, include: [] },
  server: { middlewareMode: true, hmr: false, ws: false },
});

try {
  const { offerInventoryStatus, jointCalendar } = await vite.ssrLoadModule(
    "/app/offers/offer-availability.tsx",
  );
  const start = "2026-12-31";
  const end = "2027-01-01";
  const offer = { unitIds: ["20", "21"], start, end };
  const reserved = () => "unavailable";
  const free = () => "available";
  const read = (unit, night) => (unit === "20" && night === end ? "unknown" : "unavailable");
  assert.equal(offerInventoryStatus(offer, start, reserved), "unavailable");
  assert.equal(offerInventoryStatus(offer, start, read), "unknown");
  assert.equal(offerInventoryStatus(offer, start, read, "21"), "unavailable");
  const afterCancellation = (unit, night) => (read(unit, night) === "unknown" ? "available" : "unavailable");
  assert.equal(offerInventoryStatus(offer, start, afterCancellation), "available");
  assert.equal(
    offerInventoryStatus(offer, end, (_, date) => (date === start ? "available" : "unavailable")),
    "unavailable",
  );

  const both = { ...offer, unitIds: ["20"], companionId: "21" };
  const split = (unit, night) => ((unit === "20") === (night === start) ? "available" : "unavailable");
  assert.equal(offerInventoryStatus(both, start, split), "unavailable");
  assert.equal(offerInventoryStatus(both, start, free), "available");
  assert.equal(
    offerInventoryStatus(both, start, (unit) => (unit === "20" ? "available" : "unknown")),
    "unknown",
  );
  const pair = { ...offer, deal: { type: "second-night", percent: 100 } };
  assert.equal(offerInventoryStatus(pair, start, split), "unavailable");
  assert.equal(offerInventoryStatus(pair, start, free), "available");
  assert.equal(offerInventoryStatus(pair, end, free), "elapsed");
  assert.equal(
    offerInventoryStatus(pair, start, (_, night) => (night === end ? "unknown" : "available")),
    "unknown",
  );
  // Two available nights separated by an ineligible weekday cannot be joined.
  const nonAdjacent = { ...pair, end: "2027-01-03", days: [4, 6, 0] };
  assert.equal(
    offerInventoryStatus(nonAdjacent, start, (_, night) =>
      night === nonAdjacent.end ? "unavailable" : "available",
    ),
    "unavailable",
  );
  const calendar = (...days) => ({
    connection: "connected",
    days: days.map(([date, status]) => ({ date, status })),
  });
  assert.deepEqual(
    jointCalendar(calendar([start, "available"], [end, "available"]), calendar([end, "unavailable"])),
    calendar([start, "unknown"], [end, "unavailable"]),
  );
  assert.deepEqual(
    jointCalendar({ connection: "error", days: [] }, calendar([start, "available"], [end, "unavailable"])),
    calendar([start, "unknown"], [end, "unavailable"]),
  );
  const { LIMITED_OFFERS, activeOffers, limitedIssue, limitedPeriod, limitedStayAmount, offerBenefit } =
    await vite.ssrLoadModule("/app/offers/limited-offers.ts");
  assert.equal(limitedPeriod({ start, end: start }), "31 ديسمبر");
  assert.equal(limitedPeriod({ start, end }), "31 ديسمبر – 1 يناير");
  const { getResortPrice } = await vite.ssrLoadModule("/app/booking/resort-pricing.ts");
  const { BOOKING_ADDONS, getAllowedAddons } = await vite.ssrLoadModule("/app/services/booking-addons.ts");
  const { selectedStay } = await vite.ssrLoadModule("/app/stays/stays.ts");
  const { readBookingDraft } = await vite.ssrLoadModule("/app/booking/booking-draft.ts");
  const { changeOfferExtras, chooseOfferGift, offerCatalog, quoteExtras, serviceBenefits } =
    await vite.ssrLoadModule("/app/offers/offer-gifts.ts");
  const { isDateKey, jeddahDateKey, parseDate } = await vite.ssrLoadModule("/app/booking/booking-dates.ts");
  assert.equal(jeddahDateKey(new Date("2026-12-31T20:59:59.999Z")), "2026-12-31");
  assert.equal(jeddahDateKey(new Date("2026-12-31T21:00:00.000Z")), "2027-01-01");
  const { REGULAR_OFFERS } = await vite.ssrLoadModule("/app/offers/offer-details.ts");
  const { nextStayDate } = await vite.ssrLoadModule("/app/offers/resort-offers.ts");
  const { offerShare } = await vite.ssrLoadModule("/app/offers/offer-share.ts");
  const { reviewModel } = await vite.ssrLoadModule("/app/booking/review-model.ts");
  const { reviewShareText } = await vite.ssrLoadModule("/app/booking/review-share.ts");
  const { formatNumber } = await vite.ssrLoadModule("/app/format.ts");
  const { routeHash, readRoute } = await vite.ssrLoadModule("/app/booking/booking-navigation.ts");
  const ids = new Set();
  for (const campaign of LIMITED_OFFERS) {
    assert.ok(campaign.id.startsWith("limited-") && !ids.has(campaign.id), campaign.id);
    ids.add(campaign.id);
    assert.ok(isDateKey(campaign.start) && isDateKey(campaign.end) && campaign.end >= campaign.start);
    const count = campaign.giftChoiceCount ?? 0;
    assert.ok(Number.isInteger(count) && count >= 0 && count <= campaign.gifts.length);
    assert.ok(campaign.unitIds.length && !campaign.unitIds.includes(campaign.companionId));
    assert.equal(new Set(campaign.gifts.map((gift) => gift.id)).size, campaign.gifts.length);
    for (const unit of campaign.unitIds) {
      assert.equal(selectedStay(unit).property, campaign.venue);
      const allowed = getAllowedAddons(campaign.venue, campaign.companionId ? "both" : unit);
      for (const gift of campaign.gifts) {
        assert.ok(gift.title && Number.isInteger(gift.quantity ?? 1) && (gift.quantity ?? 1) > 0);
        if (gift.serviceId)
          assert.ok(
            allowed.some((item) => item.id === gift.serviceId),
            gift.serviceId,
          );
      }
      for (const prices of [campaign.servicePrices, campaign.automaticServicePrices]) {
        for (const [id, rate] of Object.entries(prices ?? {})) {
          assert.ok(rate >= 0 && rate < allowed.find((item) => item.id === id)?.price, id);
          assert.ok(!(id in (campaign.servicePrices ?? {}) && id in (campaign.automaticServicePrices ?? {})));
        }
      }
    }
  }
  const now = new Date("2026-12-21T00:00:00+03:00");
  assert.equal(activeOffers(new Date(+now - 1)).length, 0);
  assert.equal(activeOffers(now).length, 15);
  assert.equal(activeOffers(new Date("2027-01-11T23:59:59.999+03:00")).length, 15);
  assert.equal(activeOffers(new Date("2027-01-12T00:00:00+03:00")).length, 0);
  // Detail links must be unambiguous across venues, including offers with identical titles.
  const published = { offers: activeOffers(now), hasDates: () => true, isSoldOut: () => false };
  const allOffers = [...REGULAR_OFFERS, ...published.offers];
  const { buildRegularOffers } = await vite.ssrLoadModule("/app/offers/resort-offers.ts");
  const { regularOfferCatalog } = await vite.ssrLoadModule("/app/offers/regular-offer-catalog.ts");
  assert.equal(REGULAR_OFFERS.length, regularOfferCatalog.length);
  const sample = {
    id: "sample",
    title: "عرض خاص",
    venue: "resort",
    featured: true,
    image: "unit.jpg",
    discount: 37,
    days: [6, 0, 1],
  };
  const [custom] = buildRegularOffers([sample]);
  assert.equal(custom.daysLabel, "السبت إلى الاثنين");
  assert.equal(custom.discount, 37);
  assert.throws(() => buildRegularOffers([sample, sample]));
  for (const change of [{ discount: 101 }, { days: [7] }, { id: "limited-test" }])
    assert.throws(() => buildRegularOffers([{ ...sample, ...change }]));
  assert.equal(new Set(allOffers.map((item) => item.id)).size, allOffers.length);
  for (const item of allOffers) {
    const route = readRoute(routeHash("offers", item.id));
    assert.equal(route.id, item.id);
    const message = offerShare(route.id, published);
    assert.ok(message.text.includes(item.title));
    if ("unitIds" in item) {
      for (const gift of item.gifts) assert.ok(message.text.includes(gift.title));
      assert.equal(offerShare(item.id, { ...published, isSoldOut: () => true }), null);
      assert.equal(offerShare(item.id, { ...published, hasDates: () => false }), null);
    } else assert.ok(message.text.includes(item.discount + "٪"));
  }
  const price = (id, to = "2026-12-22", changes = {}) =>
    getResortPrice(
      "2026-12-21",
      to,
      [],
      {},
      {
        cabinId: id,
        offerId: "limited-" + id,
        now,
        ...changes,
      },
    );
  assert.equal(price("2", "2026-12-24").total, 1197);
  assert.equal(price("2", "2026-12-24").gifts.length, 1);
  assert.equal(price("4", "2026-12-24").savings, 150);
  assert.equal(price("5", "2026-12-23").total, 1275);
  assert.equal(price("chalet", "2026-12-23").total, 850);
  assert.ok(price("chalet").offerIssue);
  assert.ok(price("chalet", "2026-12-24").offerIssue);
  assert.ok(price("2", "2027-01-13").offerIssue);
  assert.ok(price("1", undefined, { offerId: "limited-2" }).offerIssue);
  assert.ok(price("1", undefined, { now: new Date("2027-01-12T00:00:00+03:00") }).offerIssue);
  const promo = price("1").offer.limited;
  assert.equal(limitedIssue(promo, "2027-01-11", "2027-01-12"), null);
  assert.equal(limitedStayAmount({ ...promo, deal: { type: "amount", amount: 950 } }, 850, 1), 0);

  // Reconcile every offer with its review and share, including a paid extra.
  const week = Array.from({ length: 7 }, (_, index) => "2026-12-" + (21 + index));
  for (const item of allOffers) {
    const limited = "unitIds" in item;
    const unit = limited ? item.unitIds[0] : { resort: "1", stay: "21", chalet: "chalet" }[item.venue];
    const from = week.find((date) => !item.days || item.days.includes(parseDate(date).getDay()));
    const twoNights = item.deal?.type === "second-night";
    const gifts = item.giftChoiceCount ? item.gifts.slice(0, item.giftChoiceCount) : (item.gifts ?? []);
    const extra = getAllowedAddons(item.venue, unit).find((addon) => addon.id.endsWith("towels"));
    const input = {
      selectedKey: unit,
      from,
      to: twoNights ? nextStayDate(nextStayDate(from)) : nextStayDate(from),
      extras: { ids: [extra.id], quantities: { [extra.id]: 2 } },
      priceContext: {
        cabinId: unit,
        offerId: item.id,
        giftIds: item.giftChoiceCount ? gifts.map((gift) => gift.id) : [],
        extensionHours: item.shortStay ? 2 : 0,
        now,
      },
    };
    const { price: quote, summaryLines } = reviewModel(input);
    const amounts = (kind) => summaryLines.filter((row) => row.kind === kind).map((row) => row.amount);
    assert.equal(quote.giftsComplete, true, item.id);
    assert.deepEqual(
      amounts("gift"),
      gifts.map(() => 0),
      item.id,
    );
    assert.deepEqual(amounts("companion"), item.companionId ? [0] : [], item.id);
    assert.deepEqual(amounts("automatic"), Object.values(item.automaticServicePrices ?? {}), item.id);
    assert.deepEqual(amounts("addon"), [2 * extra.price], item.id);
    assert.deepEqual(amounts("extension"), item.shortStay ? [80] : [], item.id);
    if (twoNights) assert.deepEqual(amounts("stay"), [850, item.deal.percent === 100 ? 0 : 425], item.id);
    if (!limited) assert.equal(quote.savings, (850 * item.discount) / 100, item.id);
    const cents = summaryLines.reduce((sum, row) => sum + Math.round(row.amount * 100), 0);
    assert.equal(cents / 100, quote.total, item.id);
    const shared = reviewShareText(input);
    assert.ok(shared.endsWith("الإجمالي " + formatNumber(quote.total) + " ر.س"), item.id);
    for (const gift of item.gifts ?? []) assert.equal(shared.includes(gift.title), gifts.includes(gift));
  }

  // No default choice. A partial or stale selection must never unlock review sharing.
  const choice = price("3").offer.limited;
  const resort = getAllowedAddons("resort", "3");
  const [first, second] = choice.gifts.map((gift) => gift.id);
  for (const giftIds of [undefined, [], ["missing"]]) {
    const incomplete = price("3", undefined, { giftIds });
    assert.equal(incomplete.giftsComplete, false);
    assert.deepEqual(incomplete.gifts, []);
    assert.equal(
      reviewShareText({
        selectedKey: "3",
        from: "2026-12-21",
        to: "2026-12-22",
        extras: { ids: [], quantities: {} },
        priceContext: { cabinId: "3", offerId: choice.id, giftIds, now },
      }),
      null,
    );
  }
  const chooseTwo = (ids) => quoteExtras({ ...choice, giftChoiceCount: 2 }, ids, [], {}, resort);
  for (const ids of [[first], [first, first], [first, "missing"]]) {
    const partial = chooseTwo(ids);
    assert.equal(partial.giftsComplete, false);
    assert.deepEqual(
      partial.gifts.map((gift) => gift.id),
      [first],
    );
  }
  const complete = chooseTwo([first, second]);
  assert.equal(complete.giftsComplete, true);
  assert.equal(complete.gifts.length, 2);
  assert.equal(complete.extrasAmount, 0);
  assert.equal(complete.covered.incense, 1);
  const automatic = quoteExtras({ ...choice, giftChoiceCount: 0 }, [], [], {}, resort);
  assert.deepEqual(automatic.gifts, choice.gifts);
  assert.equal(automatic.giftsComplete, true);
  const paid = { ids: [first, "incense", second], quantities: { [first]: 1, incense: 2 } };
  const reduced = chooseOfferGift(paid, choice, [], [first]);
  assert.deepEqual(reduced, { ids: ["incense", second], quantities: { incense: 1 } });
  const switched = chooseOfferGift(reduced, choice, [first], [second]);
  assert.deepEqual(switched, { ids: ["incense"], quantities: { incense: 1 } });
  assert.deepEqual(
    price("12").gifts.map((gift) => gift.id),
    ["chocolate"],
  );
  assert.deepEqual(price("6", undefined, { giftIds: ["chocolate"] }).granted, []);

  // Automatic services apply once, even if the previous draft selected the same service.
  const slide = BOOKING_ADDONS.find((item) => item.id === "water-game");
  const hospitality = BOOKING_ADDONS.find((item) => item.id === "stay-saudi-hospitality");
  const slideOffer = price("21").offer.limited;
  const slideMessage = offerShare(slideOffer.id, published).text;
  assert.match(slideMessage, /تلقائيًا.*150.*450/);
  assert.match(slideMessage, /850.*1,000/);
  assert.doesNotMatch(slideMessage, /اختيارية/);
  assert.match(offerBenefit(slideOffer), /450.*1,000/);
  const serviceQuote = (offer, selected, quantities = {}) => {
    const quote = quoteExtras(offer, [], selected, quantities, [slide, hospitality]);
    const catalog = offerCatalog([slide, hospitality], offer, quote.granted);
    return { amount: quote.extrasAmount, benefits: serviceBenefits(catalog, quote, quantities) };
  };
  const reviewSlide = (ids, clock = now) =>
    reviewShareText({
      selectedKey: "21",
      from: "2026-12-21",
      to: "2026-12-22",
      extras: { ids, quantities: {} },
      priceContext: { cabinId: "21", offerId: slideOffer.id, now: clock },
    });
  const sharedSlide = reviewSlide([]);
  assert.equal(sharedSlide.split(slide.title).length, 2);
  assert.equal(reviewSlide([slide.id]), sharedSlide);
  assert.match(sharedSlide, /150.*450/);
  assert.match(sharedSlide, /1,000 ر.س/);
  assert.equal(reviewSlide([slide.id], new Date("2027-01-12T00:00:00+03:00")), null);
  assert.equal(price("21").total, 1000);
  assert.equal(price("21", "2026-12-24").total, 3 * 850 + 150);
  assert.equal(price("21", undefined, { offerId: null }).total, 850);
  assert.equal(price("21", undefined, { offerId: "stay-midweek" }).extrasAmount, 0);
  const included = serviceQuote(slideOffer, []);
  assert.deepEqual(included, serviceQuote(slideOffer, [slide]));
  assert.equal(included.amount, 150);
  assert.equal(included.benefits[0].automatic, true);
  assert.equal(included.benefits[0].savings, 300);
  assert.deepEqual(quoteExtras(slideOffer, [], [], {}, getAllowedAddons("stay", "20")).autoServices, []);
  // An optional reduction still needs a paid selection, and cannot alter catalogue prices.
  const optional = { ...slideOffer, automaticServicePrices: undefined, servicePrices: { [slide.id]: 150 } };
  const independent = { ids: [hospitality.id], quantities: { [hospitality.id]: 2 } };
  const withSlide = { ids: [slide.id, hospitality.id], quantities: independent.quantities };
  assert.deepEqual(changeOfferExtras(withSlide, "21", undefined, [], slideOffer), independent);
  assert.deepEqual(changeOfferExtras(independent, "21", slideOffer, [], undefined), independent);
  assert.deepEqual(changeOfferExtras(withSlide, "21", optional, [], undefined), independent);
  assert.deepEqual(changeOfferExtras(withSlide, "20", price("20").offer.limited, [], undefined), independent);
  const withTowels = { ids: ["towels"], quantities: { towels: 3 } };
  const towelGift = price("7").offer.limited;
  const leftover = changeOfferExtras(withTowels, "7", undefined, [], towelGift);
  assert.deepEqual(leftover, { ids: ["towels"], quantities: { towels: 1 } });
  assert.deepEqual(changeOfferExtras(leftover, "7", towelGift, [], undefined), leftover);
  const skipped = serviceQuote(optional, []);
  assert.equal(skipped.amount, 0);
  assert.equal(skipped.benefits[0].automatic, false);
  assert.equal(skipped.benefits[0].selected, false);
  assert.equal(skipped.benefits[0].savings, 0);
  const added = serviceQuote(optional, [slide]);
  assert.equal(added.amount, 150);
  assert.equal(added.benefits[0].savings, 300);
  assert.deepEqual(serviceQuote(price("20").offer.limited, [slide]), { amount: 450, benefits: [] });

  const mixed = serviceQuote(
    { ...optional, servicePrices: { [slide.id]: 0, [hospitality.id]: 39 } },
    [slide, hospitality],
    { [hospitality.id]: 2 },
  );
  assert.equal(mixed.amount, 78);
  assert.deepEqual(
    mixed.benefits.map((item) => item.savings),
    [450, (hospitality.price - 39) * 2],
  );

  // Reconfirm any pre-bundle draft before charging the new price. The same
  // slide is still a regular paid option for the paired sections.
  const restore = (id, extra = {}) =>
    readBookingDraft(
      JSON.stringify({
        version: 1,
        savedAt: +now,
        selectedKey: id,
        offerCabinId: id,
        planId: "limited-" + id,
        from: "2026-12-21",
        to: "2026-12-22",
        addons: [slide.id],
        ...extra,
      }),
      "2026-12-21",
      +now,
    );
  assert.deepEqual(restore("20").addons, [slide.id]);
  assert.equal(restore("20", { selectedKey: "21" }), null);
  const previousSlide = restore("21");
  assert.deepEqual(previousSlide.addons, []);
  assert.equal(previousSlide.confirmedPlanId, null);
  assert.equal(restore("21", { confirmedPlanId: "limited-20" }).confirmedPlanId, null);
  assert.equal(restore("21", { confirmedPlanId: slideOffer.id }).confirmedPlanId, slideOffer.id);
  assert.deepEqual(restore("3", { giftId: first }).giftIds, [first]);
  assert.deepEqual(restore("3", { giftId: first, giftIds: [] }).giftIds, []);
  assert.deepEqual(restore("3", { giftIds: ["missing"] }).giftIds, []);
  const saved = restore("3", { giftIds: [second], addons: [second] });
  assert.deepEqual(saved.giftIds, [second]);
  assert.deepEqual(saved.addons, []);
  assert.deepEqual(restore("2", { giftIds: [first] }).giftIds, []);
  const expired = getResortPrice(
    "2027-01-11",
    "2027-01-12",
    [slide],
    {},
    { cabinId: "21", offerId: "limited-21", now: new Date("2027-01-12T00:00:00+03:00") },
  );
  assert.ok(expired.offerIssue);
  assert.equal(expired.extrasAmount, 0);
  assert.deepEqual(expired.selectedServices, []);
  assert.deepEqual(expired.autoServices, []);
  console.log(
    "Passed all offer breakdowns and shares, gift choices, automatic services, drafts and availability.",
  );
} finally {
  await vite.close();
}
