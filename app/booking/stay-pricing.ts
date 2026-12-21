import { resortCabins, stayKey } from "../stays/stays";
import settings from "../stay-offer.json";
import { getStayAvailability, type AvailabilityResult } from "./availability";

type StayRates = {
  firstSectionNightly: number | null;
  secondSectionNightly: number | null;
  bothSectionsNightly: number | null;
  firstOfferNight: string;
  lastOfferNight: string;
};

export const DEMO_NIGHTLY_RATE = settings.demoNightly;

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

type OtherVenue = "stay" | "chalet";
export const OTHER_OFFERS: {
  id: string;
  venue: OtherVenue;
  title: string;
  discount: number;
  days: number[];
  daysLabel: string;
  image: string;
}[] = [
  {
    id: "stay-midweek",
    image: "/assets/imgs/stay/sec1_1.webp",
    venue: "stay",
    title: "عرض وسط الأسبوع",
    discount: 25,
    days: [6, 0, 1, 2, 3],
    daysLabel: "السبت إلى الأربعاء",
  },
  {
    id: "stay-thursday",
    image: "/assets/imgs/stay/sec2_1.webp",
    venue: "stay",
    title: "عرض الخميس",
    discount: 10,
    days: [4],
    daysLabel: "الخميس",
  },
  {
    id: "chalet-midweek",
    image: "/assets/imgs/chalet/chalet_2.webp",
    venue: "chalet",
    title: "عرض وسط الأسبوع",
    discount: 15,
    days: [6, 0, 1, 2, 3],
    daysLabel: "السبت إلى الأربعاء",
  },
  {
    id: "chalet-weekend",
    image: "/assets/imgs/chalet/chalet_1.webp",
    venue: "chalet",
    title: "عرض نهاية الأسبوع",
    discount: 10,
    days: [4, 5],
    daysLabel: "الخميس والجمعة",
  },
];

export function otherOffersFor(id: string) {
  const venue = id === "chalet" ? "chalet" : id === "20" || id === "21" ? "stay" : null;
  return OTHER_OFFERS.filter((offer) => offer.venue === venue);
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
  if (id === "20") return rates.firstSectionNightly;
  if (id === "21") return rates.secondSectionNightly;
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
  const states = ["20", "21"].map((key) => getStayAvailability(key, result));
  if (states.includes("unavailable")) return "unavailable";
  return states.every((state) => state === "available") ? "available" : "unknown";
}
