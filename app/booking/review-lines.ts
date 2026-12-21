import { formatAddonPrice, formatNumber } from "../format";
import { giftLabel } from "../offers/limited-offers";
import { selectionName } from "../stays/stays";
import { nightCountLabel, type ResortPrice } from "./resort-pricing";

export type SummaryLine = {
  kind: "stay" | "extension" | "companion" | "gift" | "automatic" | "addon";
  id?: string;
  title: string;
  amount: number | undefined;
  originalPrice?: number;
  included?: "مشمول" | "مشمول في الباقة";
};

export function lineValue(line: SummaryLine) {
  return line.included ?? formatAddonPrice(line.amount);
}

function extensionLabel(hours: number) {
  if (hours === 1) return "تمديد ساعة";
  if (hours === 2) return "تمديد ساعتين";
  return "تمديد " + formatNumber(hours) + " ساعات";
}

// Each amount is payable exactly once. The original prices are references,
// never extra charges or a second deduction from an already discounted rate.
export function offerLines(price: ResortPrice) {
  const { offer, nightlyRate, stayAmount, extensionHours, extensionAmount } = price;
  const limited = offer?.limited;
  const deal = limited?.deal;
  const lines: SummaryLine[] = [];
  if (deal?.type === "second-night" && nightlyRate !== null && stayAmount !== null) {
    const second = Math.round((stayAmount - nightlyRate) * 100) / 100;
    lines.push(
      { kind: "stay", title: "الليلة الأولى", amount: nightlyRate },
      {
        kind: "stay",
        title: second ? `الليلة الثانية · خصم ${formatNumber(deal.percent)}٪` : "الليلة الثانية",
        amount: second,
        originalPrice: second ? nightlyRate : undefined,
      },
    );
  } else {
    const percent = deal?.type === "percent" ? deal.percent : offer?.discount;
    const duration = offer?.shortStay ? offer.title : nightCountLabel(price.nights);
    const discount = percent ? " · خصم " + formatNumber(percent) + "٪" : "";
    lines.push({
      kind: "stay",
      title: `الإقامة · ${duration}${discount}`,
      amount: stayAmount === null ? undefined : Math.round((stayAmount - extensionAmount) * 100) / 100,
      originalPrice: price.savings > 0 ? (price.baseStayAmount ?? undefined) : undefined,
    });
  }
  if (extensionHours)
    lines.push({ kind: "extension", title: extensionLabel(extensionHours), amount: extensionAmount });
  if (limited?.companionId)
    lines.push({
      kind: "companion",
      title: selectionName(limited.companionId) + " · لنفس الموعد",
      amount: 0,
      included: deal ? "مشمول" : undefined,
    });
  for (const gift of price.gifts)
    lines.push({ kind: "gift", id: gift.id, title: giftLabel(gift), amount: 0 });
  for (const service of price.autoServices)
    lines.push({
      kind: "automatic",
      id: service.id,
      title: service.title,
      amount: service.price,
      originalPrice: service.originalPrice,
    });
  return lines;
}
