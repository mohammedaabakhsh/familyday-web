import { differenceInCalendarDays } from "date-fns";
import type { DateRange } from "react-day-picker";
import type { DateField } from "./booking-navigation";

// General stay information stays fixed, even when a short offer is selected.
export const stayTimes = {
  arrival: "16:00",
  departure: "12:00",
  arrivalLabel: "4 عصرًا",
  departureLabel: "12 ظهرًا",
};
export const standardHours = `${stayTimes.arrivalLabel} — ${stayTimes.departureLabel}`;

export const dateKey = (d: Date) =>
  `${String(d.getFullYear()).padStart(4, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const parseDate = (s: string) => new Date(`${s}T12:00:00`);
// The rate calendar uses the same fixed UTC+03:00 day as offer publication
// and expiry. Do not parse a localized date string from the guest's browser.
export const jeddahDateKey = (clock = new Date()) =>
  new Date(clock.getTime() + 3 * 3_600_000).toISOString().slice(0, 10);
export const todayInJeddah = () => parseDate(jeddahDateKey());

// Ignore impossible calendar dates instead of letting Date roll them into next month.
export function isDateKey(value: unknown): value is string {
  return (
    typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && dateKey(parseDate(value)) === value
  );
}

export function stayNights(from: string, to: string) {
  if (!isDateKey(from) || !isDateKey(to) || to <= from) return 0;
  return differenceInCalendarDays(parseDate(to), parseDate(from));
}

// DayPicker supplies midnight while restored dates use noon. Compare calendar days only.
export function pickNightlyDate(range: DateRange | undefined, field: DateField | null, day: Date): DateRange {
  if (field === "departure" && range?.from) {
    return dateKey(day) > dateKey(range.from) ? { from: range.from, to: day } : range;
  }
  const keepDeparture = field === "arrival" && range?.to && dateKey(day) < dateKey(range.to);
  return { from: day, to: keepDeparture ? range?.to : undefined };
}
