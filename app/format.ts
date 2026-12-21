import { parseDate } from "./booking/booking-dates";

const number = new Intl.NumberFormat("ar-SA-u-nu-latn");
const day = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "short" });
export const formatNumber = (value: number) => number.format(value);
export function formatAddonPrice(price: number | undefined) {
  if (price === undefined) return "السعر قيد التحديد";
  return price === 0 ? "مجانًا" : formatNumber(price) + " ر.س";
}
export const dateLabel = (key: string) => (key ? day.format(parseDate(key)) : "اختر التاريخ");
