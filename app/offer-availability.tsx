"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { addDays, addMonths, startOfMonth } from "date-fns";
import { dateKey, parseDate } from "./booking-dates";
import { loadCabinCalendar, type CabinCalendarResult, type StayAvailability } from "./availability";
import { LIMITED_OFFERS, activeOffers, isLimitedNight, requiredNights } from "./limited-offers";
import type { LimitedOffer } from "./limited-offer-types";

const empty: CabinCalendarResult = { connection: "not_configured", days: [] };
const failedCalendar: CabinCalendarResult = { connection: "error", days: [] };
const monthKey = (day: string) => day.slice(0, 7) + "-01";
const key = (unit: string, month: string) => unit + "/" + month;
type ReadNight = (unit: string, date: string) => StayAvailability;

function together(first: StayAvailability, second: StayAvailability): StayAvailability {
  if (first === "unavailable" || second === "unavailable") return "unavailable";
  return first === "available" && second === "available" ? "available" : "unknown";
}

// A missing inventory row does not prove a sale. Test contiguous windows separately
// per unit so two partly free cabins can never be combined into one two-night stay.
export function offerInventoryStatus(
  offer: LimitedOffer,
  today: string,
  read: ReadNight,
  unitId?: string,
): StayAvailability | "elapsed" {
  const length = requiredNights(offer);
  const firstNight = today > offer.start ? today : offer.start;
  let hasWindow = false;
  let uncertain = false;
  for (const unit of offer.unitIds) {
    if (unitId && unit !== unitId) continue;
    let eligible = 0;
    let possible = 0;
    let confirmed = 0;
    for (let date = firstNight; date <= offer.end; date = dateKey(addDays(parseDate(date), 1))) {
      if (!isLimitedNight(offer, date)) {
        eligible = possible = confirmed = 0;
        continue;
      }
      const primary = read(unit, date);
      const status = offer.companionId ? together(primary, read(offer.companionId, date)) : primary;
      eligible++;
      possible = status === "unavailable" ? 0 : possible + 1;
      confirmed = status === "available" ? confirmed + 1 : 0;
      if (confirmed >= length) return "available";
      if (eligible >= length) hasWindow = true;
      if (possible >= length) uncertain = true;
    }
  }
  if (!hasWindow) return "elapsed";
  return uncertain ? "unknown" : "unavailable";
}

// One request per unit/month per refresh, shared by campaign cards and the open calendar.
function createInventory() {
  let controller = new AbortController();
  const requests = new Map<string, Promise<CabinCalendarResult>>();
  return {
    load(cabinId: string, month: string) {
      const id = key(cabinId, month);
      let request = requests.get(id);
      if (!request) {
        request = loadCabinCalendar({ cabinId, month }, controller.signal).catch(() => failedCalendar);
        requests.set(id, request);
      }
      return request;
    },
    dispose() {
      controller.abort();
      requests.clear();
      controller = new AbortController();
    },
  };
}

type Inventory = ReturnType<typeof createInventory>;
async function readOfferNights(offers: LimitedOffer[], today: string, inventory: Inventory) {
  const months = new Map<string, Promise<CabinCalendarResult>>();
  for (const offer of offers) {
    const start = monthKey(offer.start > today ? offer.start : today);
    for (let month = start; month <= offer.end; month = dateKey(addMonths(parseDate(month), 1))) {
      const units = offer.companionId ? [...offer.unitIds, offer.companionId] : offer.unitIds;
      for (const unit of units) months.set(key(unit, month), inventory.load(unit, month));
    }
  }
  const nights = new Map<string, StayAvailability>();
  await Promise.all(
    Array.from(months, async ([id, request]) => {
      const result = await request;
      if (result.connection !== "connected") return;
      for (const day of result.days) nights.set(id + "/" + day.date, day.status);
    }),
  );
  return nights;
}

type OfferContext = {
  offers: LimitedOffer[];
  hasDates: (offer: LimitedOffer) => boolean;
  isSoldOut: (offer: LimitedOffer, unitId?: string) => boolean;
  read: ReadNight;
  inventory: Inventory;
};
const OfferAvailability = createContext<OfferContext | null>(null);

export function OfferAvailabilityProvider({ children }: { children: ReactNode }) {
  const [clock, setClock] = useState(() => new Date());
  const [nights, setNights] = useState(new Map<string, StayAvailability>());
  const { today, offers, inventory } = useMemo(
    () => ({
      today: new Date(clock.getTime() + 3 * 3_600_000).toISOString().slice(0, 10),
      offers: activeOffers(clock),
      inventory: createInventory(),
    }),
    [clock],
  );

  useEffect(() => {
    let disposed = false;
    readOfferNights(offers, today, inventory).then((next) => {
      if (!disposed) setNights(next);
    });
    // Refresh on a cancellation, after a backgrounded tab resumes, and at Saudi date boundaries.
    const now = clock.getTime();
    const midnight = Date.parse(today + "T00:00:00+03:00") + 86_400_000;
    const publications = LIMITED_OFFERS.map((offer) => Date.parse(offer.publishAt ?? "")).filter(
      (time) => time > now,
    );
    const next = Math.min(midnight, ...publications, offers.length ? now + 60_000 : Infinity);
    function refresh() {
      if (!document.hidden) setClock(new Date());
    }
    const timer = window.setTimeout(refresh, Math.max(0, next - Date.now()));
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      disposed = true;
      inventory.dispose();
      window.clearTimeout(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [clock, offers, today, inventory]);

  const value = useMemo(() => {
    const read: ReadNight = (unit, date) => nights.get(key(unit, monthKey(date)) + "/" + date) ?? "unknown";
    const statuses = new Map(offers.map((offer) => [offer.id, offerInventoryStatus(offer, today, read)]));
    const hasDates = (offer: LimitedOffer) => statuses.has(offer.id) && statuses.get(offer.id) !== "elapsed";
    const isSoldOut = (offer: LimitedOffer, unitId?: string) => {
      if (unitId && offer.unitIds.length > 1)
        return offerInventoryStatus(offer, today, read, unitId) === "unavailable";
      return statuses.get(offer.id) === "unavailable";
    };
    return { offers, isSoldOut, hasDates, read, inventory };
  }, [offers, today, nights, inventory]);
  return <OfferAvailability.Provider value={value}>{children}</OfferAvailability.Provider>;
}

export function useOfferAvailability() {
  const context = useContext(OfferAvailability);
  if (!context) throw new Error("OfferAvailabilityProvider is missing");
  return context;
}

export function jointCalendar(first: CabinCalendarResult, second: CabinCalendarResult): CabinCalendarResult {
  if (first.connection !== "connected" && second.connection !== "connected") {
    return first.connection === "error" || second.connection === "error" ? failedCalendar : empty;
  }
  const index = (calendar: CabinCalendarResult) =>
    new Map(
      (calendar.connection === "connected" ? calendar.days : []).map((item) => [item.date, item.status]),
    );
  const a = index(first);
  const b = index(second);
  const dates = new Set([...a.keys(), ...b.keys()]);
  return {
    connection: "connected",
    days: Array.from(dates, (date) => ({
      date,
      status: together(a.get(date) ?? "unknown", b.get(date) ?? "unknown"),
    })),
  };
}

export function useOfferCalendar(cabinId: string, month: Date, companionId?: string): CabinCalendarResult {
  const { inventory } = useOfferAvailability();
  const first = dateKey(startOfMonth(month));
  const id = key(cabinId, first) + "/" + (companionId ?? "");
  const [current, setCurrent] = useState<{ id: string; result: CabinCalendarResult } | null>(null);
  useEffect(() => {
    let stale = false;
    Promise.all([
      inventory.load(cabinId, first),
      companionId ? inventory.load(companionId, first) : undefined,
    ]).then(([main, companion]) => {
      if (!stale) setCurrent({ id, result: companion ? jointCalendar(main, companion) : main });
    });
    return () => {
      stale = true;
    };
  }, [cabinId, first, companionId, id, inventory]);
  return current?.id === id ? current.result : empty;
}
