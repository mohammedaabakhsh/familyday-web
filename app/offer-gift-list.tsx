import { Gift } from "lucide-react";
import { formatNumber } from "./format";
import type { OfferGift } from "./limited-offer-types";

type Props = {
  gifts: OfferGift[];
  choice?: { selectedId: string; onSelect: (giftId: string) => void };
};

export function OfferGiftList({ gifts, choice }: Props) {
  if (!gifts.length) return null;
  const heading = choice ? "اختر هديتك" : gifts.length === 1 ? "هدية العرض" : "هدايا العرض";
  return (
    <section className="offer-gifts" aria-label={heading}>
      <h3>
        <Gift size={20} aria-hidden="true" />
        {heading}
      </h3>
      {gifts.map((gift) => {
        const content = (
          <>
            {gift.image && <img src={gift.image} alt="" loading="lazy" />}
            <span>
              <strong>
                {gift.title}
                {gift.quantity && gift.quantity > 1 ? " × " + formatNumber(gift.quantity) : ""}
              </strong>
              {gift.description && <small>{gift.description}</small>}
            </span>
            <b>مجانًا</b>
          </>
        );
        return choice ? (
          <label className="offer-gift" key={gift.id}>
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
          <div className="offer-gift" key={gift.id}>
            {content}
          </div>
        );
      })}
    </section>
  );
}
