import {
  absorbIncluded,
  addonLinePrice,
  addonQuantity,
  includedUnits,
  normalizeAddons,
  type AddonSelection,
} from "../services/addon-selection";
import { BOOKING_ADDONS, type BookingAddon } from "../services/booking-addons";
import type { LimitedOffer, OfferGift } from "./limited-offer-types";

type GiftChoice = string | null | undefined;

// Only the choice id belongs in the draft. Everything granted by the offer is
// derived again for each stay, never once per night or as a paid selection.
function selectedGifts(offer: LimitedOffer | undefined, giftId: GiftChoice): OfferGift[] {
  if (!offer?.gifts.length) return [];
  if (!offer.chooseOne) return offer.gifts;
  return [offer.gifts.find((gift) => gift.id === giftId) ?? offer.gifts[0]];
}

// External gifts have no service id. For catalog gifts, grant the service
// itself and the contents of each included package.
function giftBenefits(offer: LimitedOffer | undefined, giftId: GiftChoice) {
  const gifts = selectedGifts(offer, giftId);
  const granted: BookingAddon[] = [];
  const covered: Record<string, number> = {};
  for (const gift of gifts) {
    if (!gift.serviceId) continue;
    const service = BOOKING_ADDONS.find(
      (item) => item.id === gift.serviceId && item.property === offer?.venue,
    );
    if (!service) continue;
    granted.push(service);
    const quantity = gift.quantity ?? 1;
    covered[service.id] = (covered[service.id] ?? 0) + quantity;
    for (const [id, count] of Object.entries(service.included ?? {})) {
      covered[id] = (covered[id] ?? 0) + (count ?? 0) * quantity;
    }
  }
  return { gifts, granted, covered };
}

export function giftedServices(offer: LimitedOffer | undefined, giftId: GiftChoice) {
  return giftBenefits(offer, giftId).granted;
}

export function chooseOfferGift(
  selection: AddonSelection,
  offer: LimitedOffer,
  currentId: GiftChoice,
  nextId: string,
) {
  const before = giftBenefits(offer, currentId);
  const after = giftBenefits(offer, nextId);
  const next = normalizeAddons(selection.ids, selection.quantities, offer.venue, after.granted);
  return absorbIncluded(next, before.covered, after.covered);
}

// Apply prices to this booking only. Changing an offer never alters the guide
// or the normal price of a service on a different booking.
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
            (service.id === item.id && !item.quantity) ||
            (item.variantGroup && item.variantGroup === service.variantGroup),
        ),
    )
    .map((item) => {
      const price = offer.servicePrices?.[item.id];
      if (
        price === undefined ||
        !Number.isFinite(price) ||
        price < 0 ||
        item.price === undefined ||
        price >= item.price
      ) {
        return item;
      }
      return { ...item, price, originalPrice: item.price };
    });
}

// Quote the same eligible services the guest can actually order. Savings are
// informational only. The discounted unit price is already in the subtotal.
export function serviceBenefits(
  catalog: BookingAddon[],
  { selectedServices, covered }: ReturnType<typeof quoteExtras>,
  quantities: AddonSelection["quantities"],
) {
  return catalog.flatMap((item) => {
    const { id, title, price, originalPrice } = item;
    if (originalPrice === undefined || price === undefined || (!item.quantity && covered[id])) return [];
    const selected = selectedServices.some((service) => service.id === id);
    const count = selected ? addonQuantity(item, quantities) : 0;
    const savings = ((Math.round(originalPrice * 100) - Math.round(price * 100)) * count) / 100;
    return [{ id, title, price, originalPrice, selected, savings }];
  });
}

export function quoteExtras(
  offer: LimitedOffer | undefined,
  giftId: GiftChoice,
  addons: BookingAddon[],
  quantities: Record<string, number>,
) {
  const { gifts, granted, covered } = giftBenefits(offer, giftId);
  const billable = offerCatalog(addons, offer, granted);
  const selectedServices = billable.filter(
    (item) =>
      !item.requiresGroup ||
      [...billable, ...granted].some((parent) => parent.variantGroup === item.requiresGroup),
  );
  for (const [id, count] of Object.entries(includedUnits(selectedServices, quantities))) {
    covered[id] = (covered[id] ?? 0) + count;
  }
  const unpriced = selectedServices.filter((item) => item.price === undefined).map((item) => item.title);
  const extrasAmount = selectedServices.reduce(
    (sum, item) => sum + (addonLinePrice(item, quantities, covered) ?? 0),
    0,
  );
  return {
    extrasAmount,
    unpriced,
    hasExtras: selectedServices.length > 0 || gifts.length > 0,
    selectedServices,
    gifts,
    granted,
    covered,
  };
}
