import { parseDate } from "./booking-dates";

const number = new Intl.NumberFormat("ar-SA-u-nu-latn");
const day = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "short" });
export const formatNumber = (value: number) => number.format(value);
export const dateLabel = (key: string) => (key ? day.format(parseDate(key)) : "اختر التاريخ");
