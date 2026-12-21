import { formatNumber } from "../format";
import { addonLinePrice, addonQuantity, type AddonSelection } from "../services/addon-selection";
import { driverRoom, getAllowedAddons } from "../services/booking-addons";
import { getProperty } from "../stays/property-catalog";
import { selectedStay, selectionName, validSelection } from "../stays/stays";
import { getResortPrice, plansForUnit, type ResortPriceContext } from "./resort-pricing";

export type ReviewInput = {
  selectedKey: string;
  from: string;
  to: string;
  extras: AddonSelection;
  priceContext: ResortPriceContext;
};

// Both the screen and the shared summary use the current quote, never stored amounts.
export function reviewModel({ selectedKey, from, to, extras, priceContext }: ReviewInput) {
  if (!validSelection(selectedKey) || (priceContext.cabinId && priceContext.cabinId !== selectedKey))
    return null;
  const selected = selectedStay(selectedKey);
  const selectedPlace = getProperty(selected.property);
  if (!selectedPlace || selectedPlace.disabled) return null;

  // Only a paired stay can add the upper floor's slide to the first section.
  const offerId = priceContext.otherOfferId ?? priceContext.offerId ?? null;
  const plan = offerId
    ? plansForUnit(selectedKey, priceContext.now).find((entry) => entry.id === offerId)
    : null;
  if (offerId && !plan) return null;
  const allowed = getAllowedAddons(selectedPlace.id, plan?.limited?.companionId ? "both" : selectedKey);
  const requested = allowed.filter((item) => extras.ids.includes(item.id));
  const price = getResortPrice(from, to, requested, extras.quantities, {
    ...priceContext,
    cabinId: selectedKey,
    offerId,
  });
  if (!price || price.offerIssue) return null;

  const lines = price.selectedServices.map((item) => {
    const quantity = addonQuantity(item, extras.quantities);
    const amount = addonLinePrice(item, extras.quantities, price.covered);
    const isRequest = item.id === driverRoom.id;
    const label = isRequest ? `طلب ${item.title} (حسب التوفر)` : item.title;
    const title = quantity > 1 ? `${label} ×\u00a0${formatNumber(quantity)}` : label;
    const included = amount === 0 && item.price !== 0;
    return { item, isRequest, title, amount, included, quantity };
  });
  return { selected, selectedPlace, selectedName: selectionName(selectedKey), price, allowed, lines };
}
