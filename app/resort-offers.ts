import { addDays, differenceInCalendarDays, format } from "date-fns";
import cabins from "./cabins.json";

export type ResortOfferId = "ten-hours" | "midweek" | "thursday" | "friday";
export type ResortOffer = { id: ResortOfferId; title: string; discount: number; shortStay: boolean; days: number[]; image?: string; timeLabel: string; daysLabel: string; terms: string[] };
const resortUnitIds = new Set(cabins.filter(cabin => cabin.property === "resort").map(cabin => String(cabin.id)));
export const ACCOMMODATION_OFFER_TERM = "الخصم على الإقامة فقط، ولا يُجمع مع عرض آخر.";
export const ALL_NIGHTS_OFFER_TERM = "يجب أن تكون جميع ليالي الإقامة ضمن أيام العرض.";
export function offerDaysTerm(daysLabel: string, suffix = "") {
 const prefix = daysLabel.includes(" إلى ") ? "من " : daysLabel.includes(" و") ? "يومي " : "يوم ";
 return `يسري العرض ${prefix}${daysLabel}${suffix}.`;
}
const ADDONS_OFFER_TERM = "لا يشمل الخصم الإضافات.";
const HOLIDAY_OFFER_TERM = "لا تشمل العروض الإجازات الرسمية والعطلات المدرسية.";
const GENERAL_OFFER_TERM = "تُطبّق الشروط والأحكام.";

export function standardOfferTerms(daysLabel: string) {
 return [HOLIDAY_OFFER_TERM, offerDaysTerm(daysLabel), ALL_NIGHTS_OFFER_TERM, ADDONS_OFFER_TERM, ACCOMMODATION_OFFER_TERM, GENERAL_OFFER_TERM];
}

export const RESORT_OFFERS: ResortOffer[] = [
 { id: "ten-hours", title: "عرض 10 ساعات", discount: 45, days: [0, 1, 2, 3], shortStay: true, daysLabel: "الأحد إلى الأربعاء", timeLabel: "4 عصرًا — 2 ليلًا", terms: [HOLIDAY_OFFER_TERM, offerDaysTerm("الأحد إلى الأربعاء"), "إقامة لمدة 10 ساعات، والخروج الساعة 2 ليلًا من اليوم التالي.", "التمديد اختياري: 40 ريالًا للساعة، حتى الساعة 10 صباحًا كحد أقصى، حسب التوفر.", "لا يشمل الخصم الإضافات أو ساعات التمديد.", ACCOMMODATION_OFFER_TERM, GENERAL_OFFER_TERM] },
 { id: "midweek", image: cabins.find(c => c.id === 2)!.images[0], title: "عرض وسط الأسبوع", discount: 20, days: [6, 0, 1, 2, 3], shortStay: false, daysLabel: "السبت إلى الأربعاء", timeLabel: "4 عصرًا — 12 ظهرًا", terms: standardOfferTerms("السبت إلى الأربعاء") },
 { id: "thursday", title: "عرض الخميس", discount: 15, days: [4], shortStay: false, daysLabel: "الخميس", timeLabel: "4 عصرًا — 12 ظهرًا", image: cabins.find(c => c.id === 10)!.images[0], terms: standardOfferTerms("الخميس") },
 { id: "friday", title: "عرض الجمعة", discount: 10, days: [5], shortStay: false, daysLabel: "الجمعة", timeLabel: "4 عصرًا — 12 ظهرًا", image: cabins.find(c => c.id === 9)!.images[0], terms: standardOfferTerms("الجمعة") },
];

// Populate from the owner's authoritative holiday/blackout calendar before live booking.
// No holiday dates or campaign expiry were supplied; never invent them.
export const RESORT_OFFER_EXCLUDED_DATES: string[] = [];
export const parseStayDate = (date: string) => new Date(`${date}T12:00:00`);
export const nextStayDate = (date: string) => format(addDays(parseStayDate(date), 1), "yyyy-MM-dd");
export const getResortOffer = (id?: string | null, cabinId?: string) => !!cabinId && resortUnitIds.has(cabinId) ? RESORT_OFFERS.find(offer => offer.id === id) ?? null : null;
type OfferSchedule = Pick<ResortOffer, "days" | "shortStay" | "daysLabel">;
export const isOfferDay = (date: Date, excludedDates = RESORT_OFFER_EXCLUDED_DATES, offer?: OfferSchedule | null) => (offer ? offer.days.includes(date.getDay()) : ![4,5].includes(date.getDay())) && !excludedDates.includes(format(date, "yyyy-MM-dd"));

export function getOfferIssue(offer: OfferSchedule | null, from: string, to: string, excludedDates = RESORT_OFFER_EXCLUDED_DATES): string | null {
 if (!offer) return null;
 const start = parseStayDate(from), end = parseStayDate(to);
 const nights = differenceInCalendarDays(end, start);
 if (!Number.isFinite(nights) || nights < 1) return "اختر موعد الإقامة لتطبيق العرض.";
 if (offer.shortStay && nights !== 1) return "عرض 10 ساعات لإقامة واحدة. اختر يوم الوصول فقط.";
 for (let i = 0; i < nights; i++) {
  if (!isOfferDay(addDays(start, i), excludedDates, offer)) return `هذا الموعد خارج أيام العرض. اختر من ${offer.daysLabel} أو تابع بالسعر الأساسي.`;
 }
 return null;
}

// A matching offer is a suggestion, not a change to the guest's selected rate or checkout time.
export function matchingResortOffers(from: string, to: string, cabinId: string) {
 if (!resortUnitIds.has(cabinId) || !from || !to || to <= from) return [];
 return RESORT_OFFERS.filter(offer => !getOfferIssue(offer, from, to));
}

export const normalizeExtensionHours = (hours: number) => Number.isFinite(hours) ? Math.max(0, Math.min(8, Math.floor(hours))) : 0;
export function offerCheckoutLabel(offer: Pick<ResortOffer, "shortStay"> | null, hours = 0) {
 if (!offer?.shortStay) return "12 ظهرًا";
 const hour = 2 + normalizeExtensionHours(hours);
 return hour === 2 ? "2 ليلًا" : `${new Intl.NumberFormat("ar-SA-u-nu-latn").format(hour)} صباحًا`;
}
