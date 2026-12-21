import { formatNumber } from "../format";
import { isDateKey, stayNights } from "./booking-dates";
import type { BookingAddon } from "../services/booking-addons";
import { quoteExtras } from "../offers/offer-gifts";
import {
  activeOffers,
  isLimitedNight,
  isLimitedPlanId,
  limitedIssue,
  limitedPeriod,
  limitedStayAmount,
  type LimitedOffer,
} from "../offers/limited-offers";
import { resortCabins, stays, stayKey } from "../stays/stays";
import { DEMO_NIGHTLY_RATE, getOtherNightlyRate, otherOffersFor, stayQuote } from "./stay-pricing";
import {
  EXTENSION_HOURLY_RATE,
  getOfferIssue,
  RESORT_OFFERS,
  nextStayDate,
  normalizeExtensionHours,
  offerCheckoutLabel,
} from "../offers/resort-offers";

// Demo prices for every resort cabin.
const RESORT_RATES: Record<string, number> = Object.fromEntries(
  resortCabins.map((cabin) => [stayKey(cabin), DEMO_NIGHTLY_RATE]),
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

export type BookingPlan = {
  id: string;
  title: string;
  shortStay: boolean;
  days: number[];
  daysLabel: string;
  timeLabel: string;
  discount: number;
  limited?: LimitedOffer;
};

const timeLabel = "4 عصرًا — 12 ظهرًا";
const standardPlans = new Map(
  stays
    .map(stayKey)
    .map((id) => [
      id,
      Object.hasOwn(RESORT_RATES, id)
        ? RESORT_OFFERS
        : otherOffersFor(id).map((plan) => ({ ...plan, shortStay: false, timeLabel })),
    ]),
);

// A single list controls the date picker, draft recovery, search and final price.
export function plansForUnit(cabinId: string, now?: Date): BookingPlan[] {
  const limitedPlans = activeOffers(now)
    .filter((entry) => entry.unitIds.includes(cabinId))
    .map((limited) => ({
      limited,
      id: limited.id,
      title: limited.title,
      shortStay: false,
      discount: 0,
      days: limited.days ?? [0, 1, 2, 3, 4, 5, 6],
      daysLabel: limitedPeriod(limited),
      timeLabel,
    }));
  return [...limitedPlans, ...(standardPlans.get(cabinId) ?? [])];
}

export function bookingPlanIssue(plan: BookingPlan, from: string, to: string) {
  return plan.limited ? limitedIssue(plan.limited, from, to) : getOfferIssue(plan, from, to);
}

export type ResortPriceContext = {
  cabinId?: string;
  offerId?: string | null;
  otherOfferId?: string | null;
  extensionHours?: number;
  giftId?: string | null;
  now?: Date;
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
  const { cabinId, giftId } = context;
  const planId = context.otherOfferId ?? context.offerId;
  const requested =
    cabinId && planId ? plansForUnit(cabinId, context.now).find((plan) => plan.id === planId) : undefined;
  const offerIssue = requested
    ? bookingPlanIssue(requested, from, to)
    : isLimitedPlanId(planId)
      ? "انتهى العرض أو لم يعد متاحًا لهذا المكان. اختر عرضًا آخر أو تابع دون عرض."
      : null;
  const offer = offerIssue ? null : (requested ?? null);
  // Never reprice selected campaign-only extras at full price while redirecting to dates.
  const eligibleExtras = offerIssue && isLimitedPlanId(planId) ? [] : addons;
  const extras = quoteExtras(offer?.limited, giftId, eligibleExtras, quantities);
  const nightlyRate = getNightlyRate(cabinId);
  const baseStayAmount = nightlyRate === null ? null : (Math.round(nightlyRate * 100) * nights) / 100;
  let savings = 0;
  if (offer?.limited && nightlyRate !== null && baseStayAmount !== null) {
    savings =
      Math.round((baseStayAmount - limitedStayAmount(offer.limited, nightlyRate, nights)) * 100) / 100;
  } else if (offer && baseStayAmount !== null) {
    savings = Math.round(baseStayAmount * offer.discount) / 100;
  } else if (
    cabinId &&
    context.otherOfferId === undefined &&
    context.offerId !== null &&
    !offerIssue &&
    !Object.hasOwn(RESORT_RATES, cabinId)
  ) {
    // Legacy estimates omit the plan. An explicit null always means base price.
    savings = stayQuote(cabinId, from, to)?.savings ?? 0;
  }
  const extensionHours = offer?.shortStay ? normalizeExtensionHours(context.extensionHours ?? 0) : 0;
  const extensionAmount = extensionHours * EXTENSION_HOURLY_RATE;
  const stayAmount =
    baseStayAmount === null ? null : Math.round((baseStayAmount - savings + extensionAmount) * 100) / 100;
  return {
    ...extras,
    nightlyRate,
    nights,
    baseStayAmount,
    savings,
    stayAmount,
    extensionHours,
    extensionAmount,
    offer,
    offerIssue,
    checkoutLabel: offerCheckoutLabel(offer, extensionHours),
    total: stayAmount === null ? null : Math.round((stayAmount + extras.extrasAmount) * 100) / 100,
    preview: !!cabinId && getOtherNightlyRate(cabinId) !== null,
  };
}

export type ResortPrice = NonNullable<ReturnType<typeof getResortPrice>>;

// Only show a free or reduced second night next to its selected paid night.
// A flat discount applies once, to arrival, never to each night in the range.
export function calendarNightlyPrice(
  cabinId: string,
  date: string,
  offerId?: string | null,
  otherOfferId?: string | null,
  arrival?: string,
): number | null {
  if (!isDateKey(date)) return null;
  if (offerId) {
    const { limited } = plansForUnit(cabinId).find((plan) => plan.id === offerId) ?? {};
    if (limited) {
      const base = getNightlyRate(cabinId);
      if (base === null || !isLimitedNight(limited, date)) return base;
      if (limited.deal?.type === "second-night") {
        if (!arrival || nextStayDate(arrival) !== date || !isLimitedNight(limited, arrival)) return base;
        return Math.round((limitedStayAmount(limited, base, 2) - base) * 100) / 100;
      }
      if (limited.deal?.type === "amount" && arrival && arrival !== date) return base;
      return limitedStayAmount(limited, base, 1);
    }
  }
  return (
    getResortPrice(date, nextStayDate(date), [], {}, { cabinId, offerId, otherOfferId })?.stayAmount ?? null
  );
}
