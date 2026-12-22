import { BOOKING_ADDONS } from "../services/booking-addons";
import type { LimitedOffer, OfferGift } from "./limited-offer-types";
import { sections, selectedStay, selectionName } from "../stays/stays";

// Inclusive stay nights, fixed for the entire trial (not a rolling window).
const trial = {
  publishAt: "2026-12-21T00:00:00+03:00",
  start: "2026-12-21",
  end: "2027-01-11",
};

// A service gift references the existing booking catalogue. An external gift only
// needs its own id and title and never becomes a purchasable catalogue item.
function service(serviceId: string, title?: string, quantity = 1): OfferGift {
  const item = BOOKING_ADDONS.find((entry) => entry.id === serviceId);
  if (!item) throw new Error("Unknown campaign service: " + serviceId);
  return { id: serviceId, serviceId, title: title ?? item.title, quantity };
}

const hospitality = service("saudi-hospitality");
const seating = service("romantic", "جلسة خارجية لشخصين");
const towels = service("towels", "روب ومناشف", 2);
const chocolate = { id: "chocolate", title: "بوكس شوكولاتة", quantity: 1 };

function trialOffer(unitId: string, settings: Partial<LimitedOffer>): LimitedOffer {
  const unit = selectedStay(unitId);
  return {
    ...trial,
    id: "limited-" + unitId,
    unitIds: [unitId],
    title: selectionName(unitId),
    venue: unit.property === "resort" ? "resort" : unit.property === "stay" ? "stay" : "chalet",
    image: unit.images[0],
    gifts: [],
    ...settings,
  };
}

// Replace these records with the same shape from the admin API. Each offer
// may target multiple units in a venue and override the dates or cover image.
export const LIMITED_OFFERS: LimitedOffer[] = [
  trialOffer("2", { deal: { type: "nightly", amount: 399 }, gifts: [hospitality] }),
  trialOffer("1", { gifts: [seating] }),
  trialOffer("chalet", { deal: { type: "second-night", percent: 100 } }),
  trialOffer(sections.first.key, {
    title: `الاستراحة · ${sections.first.label}`,
    companionId: sections.second.key,
  }),
  trialOffer(sections.second.key, {
    title: `الاستراحة · ${sections.second.label}`,
    automaticServicePrices: { "water-game": 150 },
  }),
  trialOffer("3", {
    giftChoiceCount: 1,
    gifts: [hospitality, service("games-box"), service("cinema-early", "جلسة السينما من 7 إلى 10 مساءً")],
  }),
  trialOffer("4", { deal: { type: "amount", amount: 150 } }),
  trialOffer("5", { deal: { type: "second-night", percent: 50 } }),
  trialOffer("7", { deal: { type: "nightly", amount: 599 }, gifts: [hospitality, seating, towels] }),
  trialOffer("12", { gifts: [chocolate] }),
  trialOffer("13", { deal: { type: "amount", amount: 150 } }),
  trialOffer("6", { giftChoiceCount: 1, gifts: [service("games-box"), chocolate] }),
  trialOffer("8", { gifts: [service("incense"), towels] }),
  trialOffer("10", { deal: { type: "percent", percent: 30 } }),
  trialOffer("9", { deal: { type: "nightly", amount: 599 } }),
];
