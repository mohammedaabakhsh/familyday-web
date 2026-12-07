import settings from "./stay-offer.json";
import { getStayAvailability, type AvailabilityResult } from "./availability";

export type StayRates = {
  firstSectionNightly: number | null;
  secondSectionNightly: number | null;
  bothSectionsNightly: number | null;
  firstOfferNight: string;
  lastOfferNight: string;
};

const day = 86_400_000;
function dateNumber(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN;
  const time = Date.parse(value + "T00:00:00Z");
  return Number.isFinite(time) && new Date(time).toISOString().startsWith(value) ? time / day : NaN;
}

function validRate(value: number | null): value is number {
  return value !== null && Number.isFinite(value) && value > 0;
}

// Presentation-only rates, pending confirmation before enabling booking.
export function getOtherNightlyRate(id: string, rates: StayRates = settings): number | null {
  if (id === "chalet") return 800;
  if (id === "20") return rates.firstSectionNightly;
  if (id === "21") return rates.secondSectionNightly;
  if (id === "both" && validRate(rates.firstSectionNightly) && validRate(rates.secondSectionNightly)) return rates.firstSectionNightly + rates.secondSectionNightly;
  return null;
}

// Display the active nightly offer before dates are selected; date-bound offers stay at the base rate until dates are known.
export function getOtherOfferNightlyRate(id: string, rates: StayRates = settings): number | null {
  const base = getOtherNightlyRate(id, rates);
  if (!validRate(base)) return null;
  if (id === "chalet") return Math.round(base * 85) / 100;
  if (id === "both" && !rates.firstOfferNight && !rates.lastOfferNight && validRate(rates.bothSectionsNightly)) return Math.min(base, rates.bothSectionsNightly);
  return base;
}

export function stayQuote(id: string, from: string, to: string, rates: StayRates = settings) {
  const arrival = dateNumber(from), departure = dateNumber(to);
  const nights = departure - arrival;
  if (!(nights > 0)) return null;
  const base = getOtherNightlyRate(id, rates);
  if (!validRate(base)) return null;
  const original = Math.round(base * nights * 100) / 100;
  const special = rates.bothSectionsNightly;
  let savings = id === "chalet" ? Math.round(original * 15) / 100 : 0;
  if (id === "both" && validRate(special) && special < base) {
    const start = rates.firstOfferNight ? Math.max(arrival, dateNumber(rates.firstOfferNight)) : arrival;
    const end = rates.lastOfferNight ? Math.min(departure, dateNumber(rates.lastOfferNight) + 1) : departure;
    if (end > start) savings = Math.round((end - start) * (base - special) * 100) / 100;
  }
  return {original, savings, amount: Math.round((original - savings) * 100) / 100};
}

export function sectionAvailability(id: string, result: AvailabilityResult) {
  if (id !== "both") return getStayAvailability(id, result);
  const states = ["20", "21"].map(key => getStayAvailability(key, result));
  if (states.includes("unavailable")) return "unavailable";
  return states.every(state => state === "available") ? "available" : "unknown";
}
