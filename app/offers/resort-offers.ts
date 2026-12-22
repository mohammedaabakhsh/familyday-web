import { formatNumber } from "../format";
import { addDays } from "date-fns";
import { standardHours, stayTimes, parseDate, dateKey, stayNights } from "../booking/booking-dates";
import { regularOfferCatalog, type RegularOfferInput } from "./regular-offer-catalog";

export const EXTENSION_HOURLY_RATE = 40;
export const MAX_EXTENSION_HOURS = 8;
export const normalizeExtensionHours = (hours: number) =>
  Number.isFinite(hours) ? Math.max(0, Math.min(MAX_EXTENSION_HOURS, Math.floor(hours))) : 0;
function shortStayEnd(hours: number) {
  return 2 + normalizeExtensionHours(hours);
}
export function offerDepartureTime(shortStay: boolean, hours = 0) {
  return shortStay ? String(shortStayEnd(hours)).padStart(2, "0") + ":00" : stayTimes.departure;
}
export function offerCheckoutLabel(offer: { shortStay: boolean } | null, hours = 0) {
  if (!offer?.shortStay) return stayTimes.departureLabel;
  const hour = shortStayEnd(hours);
  return hour === 2 ? "2 ليلًا" : `${formatNumber(hour)} صباحًا`;
}

const ACCOMMODATION_OFFER_TERM = "الخصم على الإقامة فقط، ولا يُجمع مع عرض آخر.";
function offerDaysTerm(daysLabel: string) {
  const prefix = daysLabel.includes(" إلى ") ? "من " : daysLabel.includes(" و") ? "يومي " : "يوم ";
  return `يسري العرض ${prefix}${daysLabel}.`;
}
const ADDONS_OFFER_TERM = "لا يشمل الخصم الإضافات.";
const HOLIDAY_OFFER_TERM = "لا يشمل العرض الإجازات الرسمية والعطلات المدرسية.";

function offerTerms(daysLabel: string, shortStay: boolean) {
  if (shortStay)
    return [
      offerDaysTerm(daysLabel),
      "إقامة لمدة 10 ساعات، والخروج الساعة 2 ليلًا من اليوم التالي.",
      `التمديد اختياري بسعر ${EXTENSION_HOURLY_RATE} ريالًا للساعة حتى الساعة 10 صباحًا كحد أقصى، حسب التوفر.`,
      "لا يشمل الخصم الإضافات أو ساعات التمديد.",
      ACCOMMODATION_OFFER_TERM,
      HOLIDAY_OFFER_TERM,
    ];
  return [offerDaysTerm(daysLabel), ADDONS_OFFER_TERM, ACCOMMODATION_OFFER_TERM, HOLIDAY_OFFER_TERM];
}

const weekdays = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

function describeDays(days: number[]) {
  const names = days.map((day) => weekdays[day]);
  if (days.length > 2 && days.every((day, i) => day === (days[0] + i) % 7))
    return names[0] + " إلى " + names.at(-1);
  return names.join(" و");
}

export function buildRegularOffers(entries: RegularOfferInput[]) {
  const seen = new Set<string>();
  return entries.map((entry) => {
    const { id, days, discount, shortStay = false } = entry;
    if (
      !/^[a-z0-9-]+$/.test(id) ||
      id.startsWith("limited-") ||
      seen.has(id) ||
      !entry.title.trim() ||
      !entry.image.trim() ||
      !["resort", "stay", "chalet"].includes(entry.venue) ||
      typeof entry.featured !== "boolean" ||
      typeof shortStay !== "boolean" ||
      !Number.isFinite(discount) ||
      discount <= 0 ||
      discount > 100 ||
      !days.length ||
      new Set(days).size !== days.length ||
      days.some((day) => !Number.isInteger(day) || day < 0 || day > 6) ||
      (shortStay && entry.venue !== "resort")
    )
      throw new Error("Invalid recurring offer: " + id);
    seen.add(id);
    const daysLabel = describeDays(days);
    return {
      ...entry,
      shortStay,
      daysLabel,
      timeLabel: shortStay
        ? `${stayTimes.arrivalLabel} — ${offerCheckoutLabel({ shortStay })}`
        : standardHours,
      terms: offerTerms(daysLabel, shortStay),
    };
  });
}

export const REGULAR_OFFERS = buildRegularOffers(regularOfferCatalog);
export type RegularOffer = (typeof REGULAR_OFFERS)[number];

// Populate from the owner's authoritative holiday/blackout calendar before live booking.
// These exclusions apply to the recurring discounts. Limited offers have their own schedule.
const RESORT_OFFER_EXCLUDED_DATES: string[] = [];
export const nextStayDate = (date: string) => dateKey(addDays(parseDate(date), 1));
type OfferSchedule = Pick<RegularOffer, "days" | "shortStay" | "daysLabel">;
export const isOfferDay = (
  date: Date,
  excludedDates = RESORT_OFFER_EXCLUDED_DATES,
  offer?: OfferSchedule | null,
) =>
  (offer ? offer.days.includes(date.getDay()) : ![4, 5].includes(date.getDay())) &&
  !excludedDates.includes(dateKey(date));

export function getOfferIssue(
  offer: OfferSchedule | null,
  from: string,
  to: string,
  excludedDates = RESORT_OFFER_EXCLUDED_DATES,
): string | null {
  if (!offer) return null;
  const nights = stayNights(from, to);
  if (!nights) return "اختر موعد الإقامة لتطبيق العرض.";
  if (offer.shortStay && nights !== 1) return "عرض 10 ساعات لإقامة واحدة. اختر يوم الوصول فقط.";
  const start = parseDate(from);
  for (let i = 0; i < nights; i++) {
    if (!isOfferDay(addDays(start, i), excludedDates, offer))
      return `هذا الموعد خارج أيام العرض. ${offerDaysTerm(offer.daysLabel)} غيّر الموعد أو تابع بالسعر الأساسي.`;
  }
  return null;
}
