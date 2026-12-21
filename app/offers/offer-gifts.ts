import {
  absorbIncluded,
  addonLinePrice,
  addonQuantity,
  includedUnits,
  normalizeAddons,
  type AddonSelection,
} from "../services/addon-selection";
import { BOOKING_ADDONS, getAllowedAddons, type BookingAddon } from "../services/booking-addons";
import type { LimitedOffer } from "./limited-offer-types";

// Only explicit choices belong in the draft. A stale, missing or duplicate ID
// can never earn a default gift or satisfy a second required choice.
export function giftChoiceIds(offer: LimitedOffer | undefined, ids?: string[]): string[] {
  const count = offer?.giftChoiceCount;
  if (!offer || !count || !Number.isInteger(count) || count < 1 || !Array.isArray(ids)) return [];
  const available = new Set(offer.gifts.map((gift) => gift.id));
  return [...new Set(ids)].filter((id) => available.has(id)).slice(0, count);
}

function discountedService(item: BookingAddon, price?: number) {
  if (
    price === undefined ||
    !Number.isFinite(price) ||
    price < 0 ||
    item.price === undefined ||
    price >= item.price
  )
    return null;
  return { ...item, price, originalPrice: item.price };
}

export function automaticServices(offer: LimitedOffer, catalog: BookingAddon[]) {
  const prices = offer.automaticServicePrices;
  if (!prices) return [];
  return catalog.flatMap((item) => {
    if (item.property !== offer.venue) return [];
    const service = discountedService(item, prices[item.id]);
    return service ? [service] : [];
  });
}

// A grant reserves a service's variant slot, permits dependent extras and
// covers its package contents. External gifts have no service to reserve.
function offerGrants(offer: LimitedOffer | undefined, giftIds?: string[], catalog = BOOKING_ADDONS) {
  const choices = giftChoiceIds(offer, giftIds);
  const count = offer?.giftChoiceCount ?? 0;
  const gifts = offer?.gifts.filter((gift) => !count || choices.includes(gift.id)) ?? [];
  const giftsComplete = choices.length === count;
  const granted: BookingAddon[] = [];
  const covered: Record<string, number> = {};

  function grant(service: BookingAddon, quantity: number) {
    granted.push(service);
    covered[service.id] = (covered[service.id] ?? 0) + quantity;
    for (const [id, units] of Object.entries(service.included ?? {})) {
      covered[id] = (covered[id] ?? 0) + (units ?? 0) * quantity;
    }
  }

  for (const gift of gifts) {
    if (!gift.serviceId) continue;
    const item = catalog.find((entry) => entry.id === gift.serviceId && entry.property === offer?.venue);
    if (item) grant(item, gift.quantity ?? 1);
  }
  const autoServices = offer ? automaticServices(offer, catalog).filter((item) => !covered[item.id]) : [];
  for (const item of autoServices) grant(item, 1);
  return { gifts, giftsComplete, autoServices, granted, covered };
}

export function giftedServices(
  offer: LimitedOffer | undefined,
  giftIds?: string[],
  catalog?: BookingAddon[],
) {
  return offerGrants(offer, giftIds, catalog).granted;
}

// Carry independent requests across offers on the same stay. Never convert a
// campaign discount into a full-price order or a gift into a paid selection.
export function changeOfferExtras(
  selection: AddonSelection,
  unitId: string,
  previous: LimitedOffer | undefined,
  giftIds: string[],
  next: LimitedOffer | undefined,
): AddonSelection {
  const venue = next?.venue ?? previous?.venue;
  if (!venue) return selection;
  const catalog = getAllowedAddons(venue, next?.companionId ? "both" : unitId);
  const before = offerGrants(previous, giftIds);
  const after = offerGrants(next, [], catalog);
  const eligible = offerCatalog(catalog, next, after.granted).filter((item) => {
    const oldPrice = previous?.servicePrices?.[item.id];
    return oldPrice === undefined || (item.price !== undefined && item.price <= oldPrice);
  });
  const allowed = new Set(eligible.map((item) => item.id));
  const ids = selection.ids.filter((id) => allowed.has(id));
  const retained = normalizeAddons(ids, selection.quantities, venue, after.granted);
  return absorbIncluded(retained, before.covered, after.covered);
}

export function chooseOfferGift(
  selection: AddonSelection,
  offer: LimitedOffer,
  currentIds: string[] | undefined,
  nextIds: string[],
) {
  const before = offerGrants(offer, currentIds);
  const after = offerGrants(offer, nextIds);
  const next = normalizeAddons(selection.ids, selection.quantities, offer.venue, after.granted);
  return absorbIncluded(next, before.covered, after.covered);
}

// A guest may order extra units of a counted gift. A service automatically
// priced with this offer is already on the bill and cannot be added again.
export function offerCatalog(
  items: BookingAddon[],
  offer: LimitedOffer | undefined,
  granted: BookingAddon[],
) {
  if (!offer) return items;
  return items
    .filter(
      (item) =>
        !granted.some(
          (service) =>
            (service.id === item.id && (!item.quantity || service.originalPrice !== undefined)) ||
            (item.variantGroup && item.variantGroup === service.variantGroup),
        ),
    )
    .map((item) => discountedService(item, offer.servicePrices?.[item.id]) ?? item);
}

// Savings are informational. Discounted prices already contribute to the subtotal.
export function serviceBenefits(
  catalog: BookingAddon[],
  { selectedServices, autoServices, covered }: ReturnType<typeof quoteExtras>,
  quantities: AddonSelection["quantities"],
) {
  return [...autoServices, ...catalog].flatMap((item, index) => {
    const { id, title, price, originalPrice } = item;
    if (originalPrice === undefined || price === undefined) return [];
    const automatic = index < autoServices.length;
    if (!automatic && !item.quantity && covered[id]) return [];
    const selected = automatic || selectedServices.some((service) => service.id === id);
    const count = automatic ? 1 : selected ? addonQuantity(item, quantities) : 0;
    const savings = ((Math.round(originalPrice * 100) - Math.round(price * 100)) * count) / 100;
    return [{ id, title, price, originalPrice, selected, automatic, savings }];
  });
}

export function quoteExtras(
  offer: LimitedOffer | undefined,
  giftIds: string[] | undefined,
  addons: BookingAddon[],
  quantities: Record<string, number>,
  eligibleCatalog: BookingAddon[],
) {
  const benefits = offerGrants(offer, giftIds, eligibleCatalog);
  const { granted, covered, autoServices } = benefits;
  const requested = new Set(addons.map((item) => item.id));
  const billable = offerCatalog(
    eligibleCatalog.filter((item) => requested.has(item.id)),
    offer,
    granted,
  );
  const selectedServices = billable.filter(
    (item) =>
      !item.requiresGroup ||
      [...billable, ...granted].some((parent) => parent.variantGroup === item.requiresGroup),
  );
  for (const [id, count] of Object.entries(includedUnits(selectedServices, quantities))) {
    covered[id] = (covered[id] ?? 0) + count;
  }
  const unpriced = selectedServices.filter((item) => item.price === undefined).map((item) => item.title);
  const automaticCents = autoServices.reduce((sum, item) => sum + Math.round(item.price * 100), 0);
  const extrasCents = selectedServices.reduce(
    (sum, item) => sum + Math.round((addonLinePrice(item, quantities, covered) ?? 0) * 100),
    automaticCents,
  );
  return {
    ...benefits,
    extrasAmount: extrasCents / 100,
    unpriced,
    selectedServices,
  };
}
