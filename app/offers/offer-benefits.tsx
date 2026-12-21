import { Fragment, type RefObject } from "react";
import { Gift } from "lucide-react";
import { formatAddonPrice, formatNumber } from "../format";
import type { BookingPlan } from "../booking/resort-pricing";
import { AddonPhoto } from "../services/addon-item";
import { servicePhotos, staySlide } from "../services/booking-addons";
import { selectionName } from "../stays/stays";
import type { OfferGift } from "./limited-offer-types";
import type { serviceBenefits } from "./offer-gifts";
import { giftChoiceLabel, giftLabel, stayBenefit } from "./limited-offers";

type GiftChoice = {
  pickerRef: RefObject<HTMLFieldSetElement | null>;
  count: number;
  selectedIds: string[];
  onChange: (ids: string[]) => void;
  showError: boolean;
};

type Props = {
  plan: BookingPlan;
  savings: number;
  checkoutLabel: string;
  services: ReturnType<typeof serviceBenefits>;
  gifts: OfferGift[];
  choice?: GiftChoice;
  reviewing: boolean;
};

function GiftContent({ gift }: { gift: OfferGift }) {
  return (
    <>
      {gift.image && <img src={gift.image} alt="" loading="lazy" />}
      <span>
        <strong>{giftLabel(gift)}</strong>
        {gift.description && <small>{gift.description}</small>}
      </span>
      <b>مجانًا</b>
    </>
  );
}

function GiftPicker({ gifts, choice }: { gifts: OfferGift[]; choice: GiftChoice }) {
  const { pickerRef, count, selectedIds, onChange, showError } = choice;
  const multiple = count > 1;
  const complete = selectedIds.length === count;
  const error = showError && !complete;
  return (
    <fieldset
      ref={pickerRef}
      className="offer-gift-picker"
      aria-describedby={error ? "gift-error" : undefined}
    >
      <legend>
        {giftChoiceLabel(count)} من الخيارات التالية {count === 2 ? "لتُضافا" : "لتُضاف"} إلى حجزك مجانًا.
      </legend>
      {multiple && (
        <small role="status">
          اخترت {formatNumber(selectedIds.length)} من {formatNumber(count)}
        </small>
      )}
      {gifts.map((gift) => {
        const checked = selectedIds.includes(gift.id);
        return (
          <label className="offer-benefit offer-gift" key={gift.id}>
            <input
              type={multiple ? "checkbox" : "radio"}
              name="offer-gift"
              value={gift.id}
              checked={checked}
              disabled={multiple && complete && !checked}
              aria-invalid={error || undefined}
              onChange={() =>
                onChange(
                  !multiple
                    ? [gift.id]
                    : checked
                      ? selectedIds.filter((id) => id !== gift.id)
                      : [...selectedIds, gift.id],
                )
              }
            />
            <GiftContent gift={gift} />
          </label>
        );
      })}
      {error && (
        <p id="gift-error" className="offer-gift-error" role="alert">
          يرجى اختيار هديتك للمتابعة.
        </p>
      )}
    </fieldset>
  );
}

export function OfferBenefits({ plan, savings, checkoutLabel, services, gifts, choice, reviewing }: Props) {
  const offer = plan.limited;
  const stay = offer?.deal
    ? stayBenefit(offer.deal, savings)
    : plan.discount
      ? { title: plan.title, value: "خصم " + formatNumber(plan.discount) + "٪" }
      : null;
  const companion = offer?.companionId && selectionName(offer.companionId);
  const otherBenefits = Number(!!stay) + Number(!!companion) + services.length;
  const giftCount = choice?.count ?? gifts.length;
  if (!otherBenefits && !giftCount) return null;
  const heading = otherBenefits
    ? otherBenefits + giftCount > 1
      ? "مميزات العرض"
      : "ميزة العرض"
    : giftCount === 1
      ? "هدية العرض"
      : "هدايا العرض";
  return (
    <section className="offer-benefits" aria-label={heading}>
      <h2>
        <Gift size={20} aria-hidden="true" />
        {heading}
      </h2>
      {stay && (
        <div className="offer-benefit">
          <span>
            <strong>{stay.title}</strong>
            {plan.shortStay && <small>ينتهي العرض الساعة {checkoutLabel} من اليوم التالي</small>}
          </span>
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
        <Fragment key={service.id}>
          <div className="offer-benefit">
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
          {service.automatic && service.id === staySlide.id && !reviewing && (
            <AddonPhoto title="الزحليقة" {...servicePhotos.slide} />
          )}
        </Fragment>
      ))}
      {choice && offer ? (
        <GiftPicker gifts={offer.gifts} choice={choice} />
      ) : (
        gifts.map((gift) => (
          <div className="offer-benefit" key={gift.id}>
            <GiftContent gift={gift} />
          </div>
        ))
      )}
    </section>
  );
}
