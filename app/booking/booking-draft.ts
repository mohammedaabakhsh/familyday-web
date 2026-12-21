import { isDateKey } from "./booking-dates";
import { selectedStay, validSelection } from "../stays/stays";
import { getAllowedAddons } from "../services/booking-addons";
import { normalizeAddons } from "../services/addon-selection";
import { normalizeExtensionHours } from "../offers/resort-offers";
import { bookingPlanIssue, plansForUnit } from "./resort-pricing";
import { isLimitedPlanId } from "../offers/limited-offers";
import { giftedServices } from "../offers/offer-gifts";

export const DRAFT_TTL = 24 * 60 * 60 * 1000;
export function readBookingDraft(raw: string | null, today: string, now = Date.now()) {
  try {
    if (!raw) return null;
    const d = JSON.parse(raw);
    if (d.version !== 1 || !Number.isFinite(d.savedAt) || d.savedAt > now || now - d.savedAt >= DRAFT_TTL)
      return null;
    const selectedKey: unknown = d.selectedKey;
    if (typeof selectedKey !== "string" || !validSelection(selectedKey)) return null;
    const property = selectedStay(selectedKey).property;
    const dates = isDateKey(d.from) && isDateKey(d.to) && d.from >= today && d.to > d.from;
    // Support existing drafts, but never take prices or gift details from storage.
    const planId = d.planId ?? (property === "resort" ? d.resortOfferId : d.otherOfferId);
    const plan =
      d.offerCabinId === selectedKey
        ? plansForUnit(selectedKey, new Date(now)).find((item) => item.id === planId)
        : undefined;
    const valid = dates ? plan && !bookingPlanIssue(plan, d.from, d.to) : plan?.limited && !d.from && !d.to;
    const offer = valid ? plan : null;
    // Reconfirm dates rather than converting a discounted service to a paid one.
    if (isLimitedPlanId(planId) && !offer) return null;
    const giftId = offer?.limited?.chooseOne
      ? (offer.limited.gifts.find((g) => g.id === d.giftId)?.id ?? null)
      : null;
    const allowed = new Set(
      getAllowedAddons(property, offer?.limited?.companionId ? "both" : selectedKey).map((item) => item.id),
    );
    const { ids: addons, quantities } = normalizeAddons(
      dates && Array.isArray(d.addons) ? d.addons.filter((id: string) => allowed.has(id)) : [],
      d.addonQuantities ?? {},
      property,
      giftedServices(offer?.limited, giftId),
    );
    return {
      selectedKey,
      from: dates ? (d.from as string) : "",
      to: dates ? (d.to as string) : "",
      addons,
      addonQuantities: quantities,
      giftId,
      offerCabinId: offer ? selectedKey : null,
      resortOfferId: property === "resort" ? (offer?.id ?? null) : null,
      otherOfferId: property === "resort" ? null : (offer?.id ?? null),
      resortExtensionHours: offer?.shortStay ? normalizeExtensionHours(d.resortExtensionHours) : 0,
    };
  } catch {
    return null;
  }
}
