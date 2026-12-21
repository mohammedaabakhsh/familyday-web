import { dateLabel, formatAddonPrice, formatNumber } from "../format";
import { giftLabel, stayBenefit } from "../offers/limited-offers";
import { selectionName } from "../stays/stays";
import { jeddahDateKey } from "./booking-dates";
import { nightCountLabel } from "./resort-pricing";
import { reviewModel, type ReviewInput } from "./review-model";

const fullDate = (date: string) => `${dateLabel(date)} ${date.slice(0, 4)}`;

// Limit the shared snapshot to the catalog, dates, benefits and prices.
// Keep account data and local draft keys out of the message.
export function reviewShareText(input: ReviewInput): string | null {
  if (input.from < jeddahDateKey(input.priceContext.now)) return null;
  const model = reviewModel(input);
  if (!model) return null;
  const { selectedPlace, selectedName, price, lines } = model;
  if (price.total === null || price.stayAmount === null) return null;

  const { offer, extensionHours } = price;
  const limited = offer?.limited;
  const deal = limited?.deal;
  const message = [`${selectedPlace.name} · ${selectedPlace.branch}`];
  if (selectedPlace.id !== "chalet") message.push(selectedName);
  if (limited?.companionId)
    message.push(`${selectionName(limited.companionId)} ${deal ? "مشمول" : "مجانًا"} لنفس الموعد`);
  message.push(
    "",
    `الدخول ${fullDate(input.from)} · 4 عصرًا`,
    `الخروج ${fullDate(input.to)} · ${price.checkoutLabel}`,
  );

  const duration = offer?.shortStay ? offer.title : nightCountLabel(price.nights);
  message.push(`الإقامة · ${duration} — ${formatAddonPrice(price.stayAmount)}`);
  if (offer?.discount) {
    const name = offer.shortStay ? "" : offer.title + " · ";
    message.push(`${name}خصم ${formatNumber(offer.discount)}٪ على الإقامة`);
  } else if (deal && (deal.type !== "nightly" || price.nights > 1)) {
    const { title, value } = stayBenefit(deal, price.savings);
    message.push(title + " " + value);
  }
  if (extensionHours) {
    const extension =
      extensionHours === 1
        ? "ساعة"
        : extensionHours === 2
          ? "ساعتين"
          : `${formatNumber(extensionHours)} ساعات`;
    message.push(`يشمل السعر تمديد ${extension} بقيمة ${formatAddonPrice(price.extensionAmount)}`);
  }
  for (const gift of price.gifts) message.push(`🎁 ${giftLabel(gift)} مجانًا`);

  if (lines.length) message.push("", "الإضافات");
  for (const { title, amount, included, item, quantity } of lines) {
    const cost = included ? "مشمول في الباقة" : formatAddonPrice(amount);
    const was =
      !included && item.originalPrice !== undefined
        ? " بدلًا من " + formatAddonPrice(item.originalPrice * quantity)
        : "";
    message.push(`• ${title} — ${cost}${was}`);
  }
  const totalLabel = price.unpriced.length ? "المجموع الجزئي" : "الإجمالي";
  message.push("", `${totalLabel} ${formatNumber(price.total)} ر.س`);
  return message.join("\n");
}
