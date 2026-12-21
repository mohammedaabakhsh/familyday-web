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
  const { LIMITED_OFFERS, activeOffers, limitedIssue, limitedStayAmount } = await vite.ssrLoadModule(
    "/app/offers/limited-offers.ts",
  );
  const { getResortPrice } = await vite.ssrLoadModule("/app/booking/resort-pricing.ts");
  const { BOOKING_ADDONS, getAllowedAddons } = await vite.ssrLoadModule("/app/services/booking-addons.ts");
  const { selectedStay } = await vite.ssrLoadModule("/app/stays/stays.ts");
  const { readBookingDraft } = await vite.ssrLoadModule("/app/booking/booking-draft.ts");
  const { offerCatalog, quoteExtras, serviceBenefits } = await vite.ssrLoadModule(
    "/app/offers/offer-gifts.ts",
  );
  const { isDateKey, jeddahDateKey } = await vite.ssrLoadModule("/app/booking/booking-dates.ts");
  assert.equal(jeddahDateKey(new Date("2026-12-31T20:59:59.999Z")), "2026-12-31");
  assert.equal(jeddahDateKey(new Date("2026-12-31T21:00:00.000Z")), "2027-01-01");
  const { REGULAR_OFFERS } = await vite.ssrLoadModule("/app/offers/offer-details.ts");
  const { offerShare } = await vite.ssrLoadModule("/app/offers/offer-share.ts");
  const { reviewShareText } = await vite.ssrLoadModule("/app/booking/review-share.ts");
  const { routeHash, readRoute } = await vite.ssrLoadModule("/app/booking/booking-navigation.ts");
  const ids = new Set();
  for (const campaign of LIMITED_OFFERS) {
    assert.ok(campaign.id.startsWith("limited-") && !ids.has(campaign.id), campaign.id);
    ids.add(campaign.id);
    assert.ok(isDateKey(campaign.start) && isDateKey(campaign.end) && campaign.end >= campaign.start);
    assert.ok(!campaign.chooseOne || campaign.gifts.length >= 2);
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
      for (const [id, rate] of Object.entries(campaign.servicePrices ?? {})) {
        assert.ok(rate >= 0 && rate < allowed.find((item) => item.id === id)?.price, id);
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
  // A saving is displayed only for services actually ordered. Reuse the
  // quoted catalogue so switching to a different plan also clears the saving.
  const slide = BOOKING_ADDONS.find((item) => item.id === "water-game");
  const hospitality = BOOKING_ADDONS.find((item) => item.id === "stay-saudi-hospitality");
  const slideOffer = price("21").offer.limited;
  const serviceQuote = (offer, selected, quantities = {}) => {
    const quote = quoteExtras(offer, null, selected, quantities);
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
  assert.ok(!reviewSlide([]).includes(slide.title));
  assert.ok(reviewSlide([slide.id]).includes(slide.title));
  assert.match(reviewSlide([slide.id]), /150.*450/);
  assert.equal(reviewSlide([slide.id], new Date("2027-01-12T00:00:00+03:00")), null);
  const skipped = serviceQuote(slideOffer, []);
  assert.equal(skipped.amount, 0);
  assert.equal(skipped.benefits[0].selected, false);
  assert.equal(skipped.benefits[0].savings, 0);
  const added = serviceQuote(slideOffer, [slide]);
  assert.equal(added.amount, 150);
  assert.equal(added.benefits[0].savings, 300);
  assert.deepEqual(serviceQuote(price("20").offer.limited, [slide]), { amount: 450, benefits: [] });

  const mixed = serviceQuote(
    { ...slideOffer, servicePrices: { [slide.id]: 0, [hospitality.id]: 39 } },
    [slide, hospitality],
    { [hospitality.id]: 2 },
  );
  assert.equal(mixed.amount, 78);
  assert.deepEqual(
    mixed.benefits.map((item) => item.savings),
    [450, (hospitality.price - 39) * 2],
  );
  const draft = JSON.stringify({
    version: 1,
    savedAt: +now,
    selectedKey: "20",
    offerCabinId: "20",
    planId: "limited-20",
    from: "2026-12-21",
    to: "2026-12-22",
    addons: ["water-game"],
  });
  assert.deepEqual(readBookingDraft(draft, "2026-12-21", +now).addons, ["water-game"]);
  const stale = { ...JSON.parse(draft), selectedKey: "21" };
  assert.equal(readBookingDraft(JSON.stringify(stale), "2026-12-21", +now), null);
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
  console.log("Passed campaign schedules, gifts, prices, availability, cancellation and paired stays.");
} finally {
  await vite.close();
}
