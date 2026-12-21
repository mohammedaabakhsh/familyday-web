export type OfferGift = {
  id: string;
  title: string;
  serviceId?: string;
  quantity?: number;
  description?: string;
  image?: string;
};

export type AccommodationDeal =
  | { type: "nightly"; amount: number }
  | { type: "amount"; amount: number }
  | { type: "percent"; percent: number }
  | { type: "second-night"; percent: number };

export type LimitedOffer = {
  id: string;
  title: string;
  venue: "resort" | "stay" | "chalet";
  unitIds: string[];
  image: string;
  start: string;
  end: string;
  publishAt?: string;
  enabled?: boolean;
  days?: number[];
  deal?: AccommodationDeal;
  companionId?: string;
  gifts: OfferGift[];
  // Omitted or zero grants every gift. A positive count requires distinct guest choices.
  giftChoiceCount?: number;
  // Automatic prices apply once per stay, optional prices only to ordered extras.
  automaticServicePrices?: Record<string, number>;
  servicePrices?: Record<string, number>;
  // Offer-specific conditions only. OfferTerms adds the closing notice for every offer.
  terms?: string[];
};
