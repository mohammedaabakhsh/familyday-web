import { REGULAR_OFFERS } from "../offers/resort-offers";
import { sections, resortCabins, stayKey } from "../stays/stays";
import settings from "../stay-offer.json";
import { getStayAvailability, type AvailabilityResult } from "./availability";

type StayRates = {
  firstSectionNightly: number | null;
  secondSectionNightly: number | null;
  bothSectionsNightly: number | null;
  firstOfferNight: string;
  lastOfferNight: string;
};

const DEMO_NIGHTLY_RATE = settings.demoNightly;

// All offer previews and quotes resolve the same base rate for a unit.
const RESORT_RATES: Record<string, number> = Object.fromEntries(
  resortCabins.map((cabin) => [stayKey(cabin), DEMO_NIGHTLY_RATE]),
);
export function isResortCabin(id: string) {
  return Object.hasOwn(RESORT_RATES, id);
}

export function getNightlyRate(cabinId?: string): number | null {
  return cabinId === undefined
    ? Math.min(...Object.values(RESORT_RATES))
    : isResortCabin(cabinId)
      ? RESORT_RATES[cabinId]
      : getOtherNightlyRate(cabinId);
}

export function otherOffersFor(id: string) {
  const venue =
    id === "chalet" ? "chalet" : id === sections.first.key || id === sections.second.key ? "stay" : null;
  return REGULAR_OFFERS.filter((offer) => offer.venue === venue);
}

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
  if (id === "chalet") return DEMO_NIGHTLY_RATE;
  if (id === sections.first.key) return rates.firstSectionNightly;
  if (id === sections.second.key) return rates.secondSectionNightly;
  if (id === "both" && validRate(rates.firstSectionNightly) && validRate(rates.secondSectionNightly))
    return Math.round((rates.firstSectionNightly + rates.secondSectionNightly) * 100) / 100;
  return null;
}

export function stayQuote(id: string, from: string, to: string, rates: StayRates = settings) {
  const arrival = dateNumber(from),
    departure = dateNumber(to);
  const nights = departure - arrival;
  if (!(nights > 0)) return null;
  const base = getOtherNightlyRate(id, rates);
  if (!validRate(base)) return null;
  const original = Math.round(base * nights * 100) / 100;
  const special = rates.bothSectionsNightly;
  const discount =
    otherOffersFor(id).find((offer) => {
      for (let night = arrival; night < departure; night++) {
        if (!offer.days.includes(new Date(night * day).getUTCDay())) return false;
      }
      return true;
    })?.discount ?? 0;
  let savings = Math.round(original * discount) / 100;
  if (id === "both" && validRate(special) && special < base) {
    const start = rates.firstOfferNight ? Math.max(arrival, dateNumber(rates.firstOfferNight)) : arrival;
    const end = rates.lastOfferNight ? Math.min(departure, dateNumber(rates.lastOfferNight) + 1) : departure;
    if (end > start) savings = Math.round((end - start) * (base - special) * 100) / 100;
  }
  return { original, savings, amount: Math.round((original - savings) * 100) / 100 };
}

export function sectionAvailability(id: string, result: AvailabilityResult) {
  if (id !== "both") return getStayAvailability(id, result);
  const states = [sections.first.key, sections.second.key].map((key) => getStayAvailability(key, result));
  if (states.includes("unavailable")) return "unavailable";
  return states.every((state) => state === "available") ? "available" : "unknown";
}
