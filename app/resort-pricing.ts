import { differenceInCalendarDays } from "date-fns";
import { addonLinePrice, includedUnits } from "./addon-selection";
import type { BookingAddon } from "./booking-addons";
import { getOtherNightlyRate, otherOffersFor, stayQuote } from "./stay-pricing";
import { getResortOffer, getOfferIssue, ACCOMMODATION_OFFER_TERM, ALL_NIGHTS_OFFER_TERM, offerDaysTerm, nextStayDate, normalizeExtensionHours, offerCheckoutLabel, type ResortOfferId } from "./resort-offers";

// Owner-selected presentation rates; confirm authoritative rates before enabling payment.
export const RESORT_RATES: Record<string, number> = {"1":800,"2":700,"3":900,"4":1000,"5":1100,"6":900,"7":1000,"8":900,"9":1400,"10":1600};
export function getNightlyRate(cabinId?: string): number | null {
  return cabinId === undefined ? Math.min(...Object.values(RESORT_RATES)) : RESORT_RATES[cabinId] ?? getOtherNightlyRate(cabinId);
}

const number = (value: number) => new Intl.NumberFormat("ar-SA-u-nu-latn").format(value);
export const nightCountLabel = (nights: number) => nights === 1 ? "ليلة واحدة" : nights === 2 ? "ليلتان" : `${number(nights)} ${nights <= 10 ? "ليال" : "ليلة"}`;

export function bookingOffersFor(cabinId: string) {
 return otherOffersFor(cabinId).map(offer => ({
  ...offer,
  shortStay: false,
  timeLabel: "4 عصرًا — 12 ظهرًا",
  terms: [offerDaysTerm(offer.daysLabel), ALL_NIGHTS_OFFER_TERM, ACCOMMODATION_OFFER_TERM],
 }));
}

export type ResortPriceContext = { cabinId?: string; offerId?: ResortOfferId | null; otherOfferId?: string | null; extensionHours?: number };
export function getResortPrice(from: string, to: string, addons: BookingAddon[] = [], quantities: Record<string, number> = {}, context: ResortPriceContext = {}) {
 const nights = differenceInCalendarDays(new Date(`${to}T12:00:00`), new Date(`${from}T12:00:00`));
 if (!Number.isFinite(nights) || nights < 1) return null;
 const extras = addons.filter(addon => !addon.requiresGroup || addons.some(parent => parent.variantGroup === addon.requiresGroup));
 const included = includedUnits(extras, quantities);
 const unpriced = extras.filter(addon => addon.price === undefined).map(addon => addon.title);
 const extrasAmount = extras.reduce((sum, addon) => sum + (addonLinePrice(addon, quantities, included) ?? 0), 0);
 const requestedOffer = getResortOffer(context.offerId, context.cabinId) ??
  (context.cabinId && context.otherOfferId ? bookingOffersFor(context.cabinId).find(plan => plan.id === context.otherOfferId) ?? null : null);
 const offerIssue = getOfferIssue(requestedOffer, from, to);
 const offer = offerIssue ? null : requestedOffer;
 const nightlyRate = getNightlyRate(context.cabinId);
 const baseStayAmount = nightlyRate === null ? null : nights * nightlyRate;
 const savings = offer && baseStayAmount !== null ? Math.round(baseStayAmount * offer.discount) / 100 : context.cabinId && context.otherOfferId === undefined ? stayQuote(context.cabinId, from, to)?.savings ?? 0 : 0;
 const extensionHours = offer?.shortStay ? normalizeExtensionHours(context.extensionHours ?? 0) : 0;
 const extensionAmount = extensionHours * 40;
 const stayAmount = baseStayAmount === null ? null : baseStayAmount - savings + extensionAmount;
 return { nightlyRate, nights, baseStayAmount, savings, stayAmount, extrasAmount, extensionHours, extensionAmount, offer, offerIssue, checkoutLabel: offerCheckoutLabel(offer, extensionHours), total: stayAmount === null ? null : stayAmount + extrasAmount, unpriced, hasExtras: extras.length > 0, preview: !!context.cabinId && getOtherNightlyRate(context.cabinId) !== null };
}

export type ResortPrice = NonNullable<ReturnType<typeof getResortPrice>>;

// One-night estimates use the same quote logic as the final booking summary.
export function calendarNightlyPrice(cabinId: string, date: string, offerId?: ResortOfferId|null, otherOfferId?: string | null): number | null {
 return getResortPrice(date,nextStayDate(date),[],{},{cabinId,offerId,otherOfferId})?.stayAmount ?? null;
}
