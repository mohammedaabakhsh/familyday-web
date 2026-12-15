import { isDateKey } from "./booking-dates";
import cabins from "./cabins.json";
import { getAllowedAddons } from "./booking-addons";
import { otherOffersFor } from "./stay-pricing";
import { normalizeAddons } from "./addon-selection";
import { getOfferIssue, getResortOffer, normalizeExtensionHours } from "./resort-offers";
export const DRAFT_KEY = "familyday-booking-draft-v1";
export const DRAFT_TTL = 24 * 60 * 60 * 1000;
export function readBookingDraft(raw: string | null, today: string, now = Date.now()) {
  try {
    if (!raw) return null;
    const d = JSON.parse(raw);
    if (d.version !== 1 || !Number.isFinite(d.savedAt) || d.savedAt > now || now - d.savedAt >= DRAFT_TTL)
      return null;
    const selectedKey: unknown = d.selectedKey;
    if (typeof selectedKey !== "string") return null;
    const property =
      selectedKey === "chalet" ? "chalet" : cabins.find((c) => String(c.id) === selectedKey)?.property;
    if (!property) return null;
    const dates = isDateKey(d.from) && isDateKey(d.to) && d.from >= today && d.to > d.from;
    // A saved extra must still be available for this specific unit.
    const allowed = new Set(getAllowedAddons(property, selectedKey).map((item) => item.id));
    const { ids: addons, quantities } = normalizeAddons(
      dates && Array.isArray(d.addons) ? d.addons.filter((id: string) => allowed.has(id)) : [],
      d.addonQuantities ?? {},
      property,
    );
    const forThisUnit = dates && d.offerCabinId === selectedKey;
    const resortPlan = forThisUnit ? getResortOffer(d.resortOfferId, selectedKey) : null;
    const otherPlan = forThisUnit
      ? otherOffersFor(selectedKey).find((item) => item.id === d.otherOfferId)
      : null;
    const offer = resortPlan && !getOfferIssue(resortPlan, d.from, d.to) ? resortPlan : null;
    const otherOffer =
      otherPlan && !getOfferIssue({ ...otherPlan, shortStay: false }, d.from, d.to) ? otherPlan : null;
    return {
      selectedKey,
      from: dates ? (d.from as string) : "",
      to: dates ? (d.to as string) : "",
      addons,
      addonQuantities: quantities,
      offerCabinId: offer || otherOffer ? selectedKey : null,
      resortOfferId: offer?.id ?? null,
      otherOfferId: otherOffer?.id ?? null,
      resortExtensionHours: offer?.shortStay ? normalizeExtensionHours(d.resortExtensionHours) : 0,
    };
  } catch {
    return null;
  }
}
