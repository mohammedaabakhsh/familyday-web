import { Gift } from "lucide-react";
import { formatAddonPrice } from "../format";
import type { LimitedOffer, OfferGift } from "./limited-offer-types";
import type { serviceBenefits } from "./offer-gifts";
import { giftLabel, stayBenefit } from "./limited-offers";
import { selectionName } from "../stays/stays";

type Props = {
  offer: LimitedOffer;
  savings: number;
  services: ReturnType<typeof serviceBenefits>;
  gifts: OfferGift[];
  choice?: { selectedId: string; onSelect: (giftId: string) => void };
  reviewing: boolean;
};

function panelHeading(otherBenefits: number, giftCount: number, choosing: boolean) {
  if (otherBenefits > 0) return otherBenefits + giftCount > 1 ? "مميزات العرض" : "ميزة العرض";
  if (choosing) return "اختر هديتك";
  return giftCount === 1 ? "هدية العرض" : "هدايا العرض";
}

export function OfferBenefits({ offer, savings, services, gifts, choice, reviewing }: Props) {
  const stay = offer.deal && stayBenefit(offer.deal, savings);
  const companion = offer.companionId && selectionName(offer.companionId);
  const otherBenefits = (stay ? 1 : 0) + (companion ? 1 : 0) + services.length;
  if (!otherBenefits && !gifts.length) return null;
  const heading = panelHeading(otherBenefits, gifts.length, Boolean(choice));
  return (
    <section className="offer-benefits" aria-label={heading}>
      <h2>
        <Gift size={20} aria-hidden="true" />
        {heading}
      </h2>
      {stay && (
        <div className="offer-benefit">
          <strong>{stay.title}</strong>
          <b>{stay.value}</b>
        </div>
      )}
      {companion && (
        <div className="offer-benefit">
          <span>
            <strong>{companion}</strong>
            <small>لنفس الموعد</small>
          </span>
          <b>{stay ? "مشمول" : "مجانًا"}</b>
        </div>
      )}
      {services.map((service) => (
        <div className="offer-benefit" key={service.id}>
          <span>
            <strong>{service.title}</strong>
            <small aria-live="polite">
              {service.selected
                ? "تمت الإضافة · وفّرت " + formatAddonPrice(service.savings)
                : reviewing
                  ? "لم تُضَف إلى الحجز"
                  : "إضافة اختيارية"}
            </small>
          </span>
          <div className="offer-service-price">
            <b>{formatAddonPrice(service.price)}</b>
            <small>بدلًا من {formatAddonPrice(service.originalPrice)}</small>
          </div>
        </div>
      ))}
      {choice && otherBenefits > 0 && <h3>اختر هديتك</h3>}
      {gifts.map((gift) => {
        const content = (
          <>
            {gift.image && <img src={gift.image} alt="" loading="lazy" />}
            <span>
              <strong>{giftLabel(gift)}</strong>
              {gift.description && <small>{gift.description}</small>}
            </span>
            <b>مجانًا</b>
          </>
        );
        return choice ? (
          <label className="offer-benefit offer-gift" key={gift.id}>
            <input
              type="radio"
              name="offer-gift"
              value={gift.id}
              checked={choice.selectedId === gift.id}
              onChange={() => choice.onSelect(gift.id)}
            />
            {content}
          </label>
        ) : (
          <div className="offer-benefit" key={gift.id}>
            {content}
          </div>
        );
      })}
    </section>
  );
}
