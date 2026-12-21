import type { LimitedOffer } from "./limited-offer-types";
import { REGULAR_OFFERS } from "./resort-offers";

export { REGULAR_OFFERS };

// Both the detail page and the share button resolve against the currently published offers.
export function findOffer(id: string | undefined, campaigns: LimitedOffer[]) {
  if (!id) return;
  return campaigns.find((offer) => offer.id === id) ?? REGULAR_OFFERS.find((offer) => offer.id === id);
}
