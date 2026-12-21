import { OTHER_OFFERS } from "../booking/stay-pricing";
import type { LimitedOffer } from "./limited-offer-types";
import { RESORT_OFFERS, standardOfferTerms } from "./resort-offers";

export const REGULAR_OFFERS = [
  ...RESORT_OFFERS.map((offer) => ({
    ...offer,
    venue: "resort" as const,
  })),
  ...OTHER_OFFERS.map((offer) => ({
    ...offer,
    terms: standardOfferTerms(offer.daysLabel),
  })),
];

// Both the detail page and the share button resolve against the currently published offers.
export function findOffer(id: string | undefined, campaigns: LimitedOffer[]) {
  if (!id) return;
  return campaigns.find((offer) => offer.id === id) ?? REGULAR_OFFERS.find((offer) => offer.id === id);
}
