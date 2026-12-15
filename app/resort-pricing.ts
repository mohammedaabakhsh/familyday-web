import { formatNumber } from "./format";
import { isDateKey, stayNights } from "./booking-dates";
import { addonLinePrice, includedUnits } from "./addon-selection";
import type { BookingAddon } from "./booking-addons";
import cabins from "./cabins.json";
import { DEMO_NIGHTLY_RATE, getOtherNightlyRate, otherOffersFor, stayQuote } from "./stay-pricing";
import {
  EXTENSION_HOURLY_RATE,
  getResortOffer,
  getOfferIssue,
  standardOfferTerms,
  nextStayDate,
  normalizeExtensionHours,
  offerCheckoutLabel,
  type ResortOfferId,
} from "./resort-offers";

// Demo prices for every resort cabin.
export const RESORT_RATES: Record<string, number> = Object.fromEntries(
  cabins.filter((cabin) => cabin.property === "resort").map((cabin) => [String(cabin.id), DEMO_NIGHTLY_RATE]),
);
export function getNightlyRate(cabinId?: string): number | null {
  return cabinId === undefined
    ? Math.min(...Object.values(RESORT_RATES))
    : Object.hasOwn(RESORT_RATES, cabinId)
      ? RESORT_RATES[cabinId]
      : getOtherNightlyRate(cabinId);
}

export const nightCountLabel = (nights: number) =>
  nights === 1
    ? "ليلة واحدة"
    : nights === 2
      ? "ليلتان"
      : `${formatNumber(nights)} ${nights <= 10 ? "ليال" : "ليلة"}`;

export function bookingOffersFor(cabinId: string) {
  return otherOffersFor(cabinId).map((offer) => ({
    ...offer,
    shortStay: false,
    timeLabel: "4 عصرًا — 12 ظهرًا",
    terms: standardOfferTerms(offer.daysLabel),
  }));
}

export type ResortPriceContext = {
  cabinId?: string;
  offerId?: ResortOfferId | null;
  otherOfferId?: string | null;
  extensionHours?: number;
};
export function getResortPrice(
  from: string,
  to: string,
  addons: BookingAddon[] = [],
  quantities: Record<string, number> = {},
  context: ResortPriceContext = {},
) {
  const nights = stayNights(from, to);
  if (!nights) return null;
  const extras = addons.filter(
    (addon) => !addon.requiresGroup || addons.some((parent) => parent.variantGroup === addon.requiresGroup),
  );
  const included = includedUnits(extras, quantities);
  const unpriced = extras.filter((addon) => addon.price === undefined).map((addon) => addon.title);
  const extrasAmount = extras.reduce(
    (sum, addon) => sum + (addonLinePrice(addon, quantities, included) ?? 0),
    0,
  );
  const requestedOffer =
    getResortOffer(context.offerId, context.cabinId) ??
    (context.cabinId && context.otherOfferId
      ? (bookingOffersFor(context.cabinId).find((plan) => plan.id === context.otherOfferId) ?? null)
      : null);
  const offerIssue = getOfferIssue(requestedOffer, from, to);
  const offer = offerIssue ? null : requestedOffer;
  const nightlyRate = getNightlyRate(context.cabinId);
  const baseStayAmount = nightlyRate === null ? null : (Math.round(nightlyRate * 100) * nights) / 100;
  // null explicitly selects the base rate. Only callers omitting otherOfferId
  // request the legacy automatic estimate for a non-resort venue.
  let savings = 0;
  if (offer && baseStayAmount !== null) {
    savings = Math.round(baseStayAmount * offer.discount) / 100;
  } else if (
    context.cabinId &&
    context.otherOfferId === undefined &&
    !Object.hasOwn(RESORT_RATES, context.cabinId)
  ) {
    savings = stayQuote(context.cabinId, from, to)?.savings ?? 0;
  }
  const extensionHours = offer?.shortStay ? normalizeExtensionHours(context.extensionHours ?? 0) : 0;
  const extensionAmount = extensionHours * EXTENSION_HOURLY_RATE;
  const stayAmount =
    baseStayAmount === null ? null : Math.round((baseStayAmount - savings + extensionAmount) * 100) / 100;
  return {
    nightlyRate,
    nights,
    baseStayAmount,
    savings,
    stayAmount,
    extrasAmount,
    extensionHours,
    extensionAmount,
    offer,
    offerIssue,
    checkoutLabel: offerCheckoutLabel(offer, extensionHours),
    total: stayAmount === null ? null : Math.round((stayAmount + extrasAmount) * 100) / 100,
    unpriced,
    hasExtras: extras.length > 0,
    preview: !!context.cabinId && getOtherNightlyRate(context.cabinId) !== null,
  };
}

export type ResortPrice = NonNullable<ReturnType<typeof getResortPrice>>;

// One-night estimates use the same quote logic as the final booking summary.
export function calendarNightlyPrice(
  cabinId: string,
  date: string,
  offerId?: ResortOfferId | null,
  otherOfferId?: string | null,
): number | null {
  if (!isDateKey(date)) return null;
  return (
    getResortPrice(date, nextStayDate(date), [], {}, { cabinId, offerId, otherOfferId })?.stayAmount ?? null
  );
}
