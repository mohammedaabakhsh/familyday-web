import { addDays } from "date-fns";
import { getAllowedAddons, staySlide } from "../services/booking-addons";
import { dateKey, parseDate, stayNights } from "../booking/booking-dates";
import { getNightlyRate } from "../booking/stay-pricing";
import { dateLabel, formatAddonPrice, formatNumber } from "../format";
import { LIMITED_OFFERS } from "./limited-offer-catalog";
import type { AccommodationDeal, LimitedOffer, OfferGift } from "./limited-offer-types";
import { offerCatalog, quoteExtras, serviceBenefits } from "./offer-gifts";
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

export function giftChoiceLabel(count: number) {
  if (count === 1) return "اختر هدية واحدة";
  if (count === 2) return "اختر هديتين";
  return `اختر ${formatNumber(count)} ${count <= 10 ? "هدايا" : "هدية"}`;
}

// Without search dates use the shortest eligible stay. A mandatory service is
// charged once per reservation, even when the offer requires multiple nights.
function servicePreview(offer: LimitedOffer, unitId?: string, nights = requiredNights(offer)) {
  if (!offer.automaticServicePrices && !offer.servicePrices) return null;
  const unit = unitId || (offer.unitIds.length === 1 ? offer.unitIds[0] : undefined);
  const catalog = getAllowedAddons(offer.venue, offer.companionId ? "both" : unit);
  const quote = quoteExtras(offer, undefined, [], {}, catalog);
  const services = serviceBenefits(offerCatalog(catalog, offer, quote.granted), quote, {});
  const first = services[0];
  if (!first) return null;
  const rate = unit ? getNightlyRate(unit) : null;
  const stay = rate === null ? null : limitedStayAmount(offer, rate, nights);
  const total = stay !== null && first.automatic ? Math.round((stay + quote.extrasAmount) * 100) / 100 : null;
  return { services, first, stay, total, duration: nights === 1 ? "ليلة" : "ليلتين" };
}

export function offerServiceDetails(offer: LimitedOffer, unitId?: string) {
  const preview = servicePreview(offer, unitId);
  if (!preview) return [];
  const { services, stay, total, duration } = preview;
  const lines = services.map((item) => {
    const label = item.automatic ? `تُضاف ${item.title} تلقائيًا` : `${item.title} · إضافة اختيارية`;
    return `${label} · ${formatAddonPrice(item.price)} بدلًا من ${formatAddonPrice(item.originalPrice)}`;
  });
  if (total !== null && stay !== null) {
    const withService = services.length === 1 && services[0].id === staySlide.id ? "الزحليقة" : "الإضافات";
    lines.push(
      `الإقامة ل${duration} ${formatAddonPrice(stay)} · الإجمالي مع ${withService} ${formatAddonPrice(total)}`,
    );
  }
  return lines;
}

export function offerHeadline(offer: LimitedOffer) {
  const { deal, companionId, giftChoiceCount, gifts } = offer;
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
  const service = servicePreview(offer)?.first;
  if (service) {
    const name = service.id === staySlide.id ? "الزحليقة" : service.title;
    return name + (service.price === 0 ? " " : " بـ") + formatAddonPrice(service.price);
  }
  if (giftChoiceCount) return giftChoiceLabel(giftChoiceCount);
  return gifts.length > 1 ? "هدايا مع إقامتك" : "هدية مع إقامتك";
}

export function offerBenefit(
  offer: LimitedOffer,
  { unitId, quoted, nights }: { unitId?: string; quoted?: boolean; nights?: number } = {},
) {
  const { gifts, deal, giftChoiceCount, companionId } = offer;
  const preview = servicePreview(offer, unitId, nights);
  if (preview?.first.automatic) {
    const { first, duration, total } = preview;
    const price = deal || companionId ? first.title + " " + formatAddonPrice(first.price) + " " : "";
    const details =
      quoted || total === null
        ? "مرة واحدة لكل حجز"
        : nights
          ? "الإجمالي " + formatAddonPrice(total)
          : `إجمالي ${duration} ${formatAddonPrice(total)}`;
    return price + "بدلًا من " + formatAddonPrice(first.originalPrice) + " · " + details;
  }
  if (gifts.length) {
    if (giftChoiceCount) return (deal ? giftChoiceLabel(giftChoiceCount) + " " : "") + "مجانًا مع الإقامة";
    return gifts.map((gift) => gift.title).join(" و") + " مجانًا";
  }
  if (companionId)
    return deal ? "القسمان معًا لنفس الموعد" : companionLabel(companionId) + " مجانًا لنفس الموعد";
  if (preview) return "إضافة اختيارية بدلًا من " + formatAddonPrice(preview.first.originalPrice);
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
  const preview = servicePreview(offer);
  if (preview?.first.automatic) {
    terms.push("تُضاف الخدمات المشمولة تلقائيًا مرة واحدة لكل حجز مهما كان عدد الليالي.");
  }
  if (preview?.services.some((item) => !item.automatic))
    terms.push("تُحسب الخدمة الاختيارية عند إضافتها فقط.");
  if (offer.gifts.length)
    terms.push(
      offer.giftChoiceCount
        ? "يسري اختيار الهدايا مرة واحدة لكل حجز."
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
