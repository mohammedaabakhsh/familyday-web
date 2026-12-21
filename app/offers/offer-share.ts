import { getProperty } from "../stays/property-catalog";
import { selectionName } from "../stays/stays";
import type { LimitedOffer } from "./limited-offer-types";
import {
  giftChoiceLabel,
  giftLabel,
  limitedPeriod,
  offerDays,
  offerServiceDetails,
  stayBenefit,
} from "./limited-offers";
import type { useOfferAvailability } from "./offer-availability";
import { findOffer } from "./offer-details";

type Availability = Pick<ReturnType<typeof useOfferAvailability>, "offers" | "hasDates" | "isSoldOut">;

function campaignLines(offer: LimitedOffer) {
  const { deal, companionId, gifts, giftChoiceCount } = offer;
  const lines: string[] = [];
  if (offer.unitIds.length > 1) lines.push(offer.unitIds.map(selectionName).join("، "));
  if (deal) {
    const { title, value } = stayBenefit(deal);
    const condition = deal.type === "second-night" ? " عند حجز ليلتين متتاليتين" : "";
    lines.push(title + " " + value + condition);
  }
  if (companionId) lines.push(selectionName(companionId) + (deal ? " مشمول" : " مجانًا") + " لنفس الموعد");
  lines.push(...offerServiceDetails(offer));
  if (gifts.length) {
    const names = gifts.map(giftLabel).join("، ");
    lines.push(
      giftChoiceCount
        ? giftChoiceLabel(giftChoiceCount) + " مجانًا من بين " + names
        : names + " مجانًا مع الحجز",
    );
  }
  lines.push("فترة الإقامة " + limitedPeriod(offer));
  if (offer.days) lines.push(offerDays(offer.days));
  return lines;
}

export function offerShare(id: string | undefined, availability: Availability) {
  const offer = findOffer(id, availability.offers);
  if (!offer) return null;
  const place = getProperty(offer.venue);
  if (!place || place.disabled) return null;
  const limited = "unitIds" in offer;
  const title = limited ? offer.title + " · عرض لفترة محدودة" : offer.title;
  const lines = [title, place.name + " · " + place.location];
  if (limited) {
    if (!availability.hasDates(offer) || availability.isSoldOut(offer)) return null;
    lines.push(...campaignLines(offer));
  } else {
    lines.push("خصم " + offer.discount + "٪ على الإقامة", offer.daysLabel);
    if ("shortStay" in offer && offer.shortStay) lines.push(offer.timeLabel);
  }
  return { title, text: lines.join("\n") };
}
