import { dateLabel, formatAddonPrice, formatNumber } from "../format";
import { stayTimes, jeddahDateKey } from "./booking-dates";
import { lineValue } from "./review-lines";
import { reviewModel, type ReviewInput } from "./review-model";

const fullDate = (date: string) => `${dateLabel(date)} ${date.slice(0, 4)}`;

// Limit the shared snapshot to the catalog, dates, benefits and prices.
// Keep account data and local draft keys out of the message.
export function reviewShareText(input: ReviewInput): string | null {
  if (input.from < jeddahDateKey(input.priceContext.now)) return null;
  const model = reviewModel(input);
  if (!model) return null;
  const { selectedPlace, selectedName, price, summaryLines } = model;
  if (price.total === null || !price.giftsComplete) return null;

  const message = [`${selectedPlace.name} · ${selectedPlace.branch}`];
  if (selectedPlace.id !== "chalet") message.push(selectedName);
  message.push(
    "",
    `الدخول ${fullDate(input.from)} · ${stayTimes.arrivalLabel}`,
    `الخروج ${fullDate(input.to)} · ${price.checkoutLabel}`,
  );

  if (price.offer && !price.offer.limited && !price.offer.shortStay) message.push(price.offer.title);
  if (price.offer && price.savings > 0) message.push(`وفّرت ${formatNumber(price.savings)} ر.س على الإقامة`);
  message.push("");
  for (const line of summaryLines) {
    const prefix = line.kind === "gift" ? "🎁 " : line.kind === "addon" ? "• " : "";
    const was = line.originalPrice === undefined ? "" : " بدلًا من " + formatAddonPrice(line.originalPrice);
    message.push(`${prefix}${line.title} — ${lineValue(line)}${was}`);
  }
  const totalLabel = price.unpriced.length ? "المجموع الجزئي" : "الإجمالي";
  message.push("", `${totalLabel} ${formatNumber(price.total)} ر.س`);
  return message.join("\n");
}
