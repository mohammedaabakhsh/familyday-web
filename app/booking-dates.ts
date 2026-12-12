import type { DateRange } from "react-day-picker";
import type { DateField } from "./booking-navigation";

export const dateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const parseDate = (s: string) => new Date(`${s}T12:00:00`);
export const todayInJeddah = () => parseDate(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()));

// DayPicker supplies midnight while restored dates use noon. Compare calendar days only.
export function pickNightlyDate(range: DateRange | undefined, field: DateField | null, day: Date): DateRange {
 if (field === "departure" && range?.from) {
  return dateKey(day) > dateKey(range.from) ? { from: range.from, to: day } : range;
 }
 const keepDeparture = field === "arrival" && range?.to && dateKey(day) < dateKey(range.to);
 return { from: day, to: keepDeparture ? range?.to : undefined };
}
