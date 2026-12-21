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
  chooseOne?: boolean;
  servicePrices?: Record<string, number>;
  terms?: string[];
};
