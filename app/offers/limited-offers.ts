import { addDays } from "date-fns";
import { BOOKING_ADDONS } from "../services/booking-addons";
import { dateKey, parseDate, stayNights } from "../booking/booking-dates";
import { dateLabel, formatAddonPrice, formatNumber } from "../format";
import { LIMITED_OFFERS } from "./limited-offer-catalog";
import type { AccommodationDeal, LimitedOffer, OfferGift } from "./limited-offer-types";
import { selectionName } from "../stays/stays";

export { LIMITED_OFFERS };
export type { LimitedOffer } from "./limited-offer-types";

// A saved selection can outlive its offer, including across midnight on an open tab.
export function isLimitedPlanId(id: unknown) {
  return typeof id === "string" && id.startsWith("limited-");
}

export function activeOffers(now = new Date()) {
  const time = now.getTime();
  return LIMITED_OFFERS.filter(
    (offer) =>
      offer.enabled !== false &&
      (!offer.publishAt || Date.parse(offer.publishAt) <= time) &&
      time <= Date.parse(offer.end + "T23:59:59.999+03:00"),
  );
}

export function requiredNights(offer: LimitedOffer) {
  return offer.deal?.type === "second-night" ? 2 : 1;
}

export function isLimitedNight(offer: LimitedOffer, date: string) {
  return (
    date >= offer.start && date <= offer.end && (!offer.days || offer.days.includes(parseDate(date).getDay()))
  );
}

export function limitedPeriod(offer: LimitedOffer) {
  return offer.start === offer.end
    ? dateLabel(offer.start)
    : dateLabel(offer.start) + " – " + dateLabel(offer.end);
}

export function limitedIssue(offer: LimitedOffer, from: string, to: string) {
  const count = stayNights(from, to);
  if (!count) return "اختر موعد الإقامة لتطبيق العرض.";
  if (requiredNights(offer) === 2 && count !== 2) return "يسري هذا العرض على ليلتين متتاليتين فقط.";
  const first = parseDate(from);
  for (let i = 0; i < count; i++)
    if (!isLimitedNight(offer, dateKey(addDays(first, i))))
      return `اختر ليالي الإقامة من أيام العرض (${limitedPeriod(offer)}) أو غيّر العرض.`;
  return null;
}

// Work in halalas. Flat discounts are per stay, fixed rates per night.
export function limitedStayAmount(offer: LimitedOffer, baseNightlyRate: number, nights: number) {
  const rate = Math.round(baseNightlyRate * 100);
  const base = rate * nights;
  const { deal } = offer;
  if (!deal) return base / 100;
  switch (deal.type) {
    case "nightly":
      return (Math.round(deal.amount * 100) * nights) / 100;
    case "amount":
      return Math.max(0, base - Math.round(deal.amount * 100)) / 100;
    case "percent":
      return (base - Math.round((base * deal.percent) / 100)) / 100;
    case "second-night":
      return nights === 2 ? (base - Math.round((rate * deal.percent) / 100)) / 100 : base / 100;
  }
}

function companionLabel(id: string) {
  if (id === "21") return "القسم الثاني";
  if (id === "20") return "القسم الأول";
  return selectionName(id);
}

export function offerHeadline({ deal, companionId, servicePrices, chooseOne, gifts }: LimitedOffer) {
  if (deal) {
    switch (deal.type) {
      case "nightly":
        return formatAddonPrice(deal.amount);
      case "amount":
        return "خصم " + formatAddonPrice(deal.amount);
      case "percent":
        return "خصم " + formatNumber(deal.percent) + "٪";
      case "second-night":
        return deal.percent === 100 ? "ليلة مجانية" : "خصم " + formatNumber(deal.percent) + "٪";
    }
  }
  if (companionId) return "القسمان بسعر قسم";
  if (servicePrices && Object.keys(servicePrices).length) {
    const [id, price] = Object.entries(servicePrices)[0];
    const name = id === "water-game" ? "الزحليقة" : "خدمة";
    return name + (price === 0 ? " " : " بـ") + formatAddonPrice(price);
  }
  if (chooseOne) return "اختر هديتك";
  return gifts.length > 1 ? "هدايا مجانية" : "هدية مجانية";
}

export function offerBenefit(offer: LimitedOffer) {
  const { gifts, deal, chooseOne, companionId, servicePrices } = offer;
  if (gifts.length) {
    if (chooseOne) return "هدية من اختيارك مع الإقامة";
    return gifts.map((gift) => gift.title).join(" و") + " مجانًا";
  }
  if (companionId)
    return deal ? "القسمان معًا لنفس الموعد" : companionLabel(companionId) + " مجانًا لنفس الموعد";
  if (servicePrices && Object.keys(servicePrices).length) {
    const item = BOOKING_ADDONS.find((entry) => entry.id === Object.keys(servicePrices)[0]);
    if (item?.id === "water-game") return "بدلًا من " + formatAddonPrice(item.price) + " مع حجز القسم الثاني";
    if (item) return item.title + " بدلًا من " + formatAddonPrice(item.price);
  }
  if (deal?.type === "second-night")
    return deal.percent === 100 ? "ليلتان متتاليتان بسعر ليلة" : "على الليلة الثانية من ليلتين متتاليتين";
  if (deal?.type === "nightly") return "سعر خاص لليلة الواحدة";
  return deal?.type === "amount" ? "من إجمالي الإقامة" : "على سعر الإقامة";
}

// A fixed discount on the public offer is a maximum. Once dates are selected,
// show what the quote actually deducts (which cannot exceed the stay amount).
export function stayBenefit(deal: AccommodationDeal, savings?: number) {
  switch (deal.type) {
    case "nightly":
      return { title: "سعر الليلة", value: formatAddonPrice(deal.amount) };
    case "amount":
      return { title: "خصم على إجمالي الإقامة", value: formatAddonPrice(savings ?? deal.amount) };
    case "percent":
      return { title: "خصم على الإقامة", value: formatNumber(deal.percent) + "٪" };
    case "second-night":
      return {
        title: "الليلة الثانية",
        value: deal.percent === 100 ? "مجانًا" : "خصم " + formatNumber(deal.percent) + "٪",
      };
  }
}

export function giftLabel(gift: OfferGift) {
  return gift.title + (gift.quantity && gift.quantity > 1 ? " × " + formatNumber(gift.quantity) : "");
}

export function offerDays(days: number[]) {
  const weekdays = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  return "أيام العرض " + days.map((i) => weekdays[i]).join("، ");
}

export function offerTerms(offer: LimitedOffer) {
  const terms = [...(offer.terms ?? [])];
  if (offer.deal?.type === "nightly") terms.push("السعر المعروض لليلة الواحدة.");
  if (offer.deal?.type === "amount") terms.push("يُخصم المبلغ مرة واحدة من إجمالي الإقامة.");
  if (offer.deal?.type === "second-night")
    terms.push("يشترط حجز ليلتين متتاليتين ضمن فترة العرض. يُطبّق الخصم على الليلة الثانية فقط.");
  if (offer.companionId) terms.push("يشترط توفر القسمين معًا طوال مدة الإقامة.");
  for (const [id, price] of Object.entries(offer.servicePrices ?? {})) {
    const service = BOOKING_ADDONS.find((item) => item.id === id);
    if (service)
      terms.push(
        `اختر «${service.title}» من إضافات الإقامة ${price === 0 ? "" : "بسعر "}${formatAddonPrice(price)} بدلًا من ${formatAddonPrice(service.price)}.`,
      );
  }
  if (offer.gifts.length)
    terms.push(
      offer.chooseOne
        ? "اختر هدية واحدة من إضافات الإقامة لكل حجز."
        : offer.gifts.length === 1
          ? "تُضاف الهدية مرة واحدة لكل حجز."
          : "تُضاف الهدايا المشمولة مرة واحدة لكل حجز.",
    );
  if (offer.days) terms.push(offerDays(offer.days));
  return [
    ...terms,
    "يجب أن تقع جميع ليالي الإقامة ضمن فترة العرض.",
    "لا يُجمع مع عرض آخر، وتُحسب الطلبات الإضافية بشكل مستقل.",
  ];
}
