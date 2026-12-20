import { formatNumber } from "./format";
import {
  bookingOffersFor,
  getNightlyRate,
  nightCountLabel,
  RESORT_RATES,
  type ResortPrice,
} from "./resort-pricing";
import { Tag, Clock3 } from "lucide-react";
import { getOfferIssue, matchingResortOffers, RESORT_OFFERS } from "./resort-offers";

// Badges and the advertised price must cover the same set of eligible nights.
export function eligibleCardOffers(cabinId: string, from = "", to = "") {
  const dated = !!(from || to);
  if (Object.hasOwn(RESORT_RATES, cabinId)) {
    return dated ? matchingResortOffers(from, to, cabinId) : [...RESORT_OFFERS];
  }
  return bookingOffersFor(cabinId).filter((offer) => !dated || !getOfferIssue(offer, from, to));
}

export function getAccommodationCardPrice(cabinId: string, from = "", to = "") {
  const base = getNightlyRate(cabinId);
  if (base === null) return null;
  // A card estimates the lowest eligible rate. The guest still chooses a plan in the calendar.
  const [best] = eligibleCardOffers(cabinId, from, to).sort((a, b) => b.discount - a.discount);
  const amount = (Math.round(base * 100) - Math.round(base * (best?.discount ?? 0))) / 100;
  return { base, amount, unit: best?.shortStay ? "/ 10 ساعات" : "/ ليلة" };
}

export function AccommodationCardPrice({
  cabinId,
  from,
  to,
}: {
  cabinId: string;
  from?: string;
  to?: string;
}) {
  const price = getAccommodationCardPrice(cabinId, from, to);
  if (!price) return null;
  return (
    <div className="stay-price">
      <div>
        <small className="card-price-prefix">يبدأ من</small>
        <div className="card-offer-price">
          {price.amount < price.base && <del>{formatNumber(price.base)} ر.س</del>}
          <strong>
            {formatNumber(price.amount)} <span>ر.س</span>{" "}
            <small className="card-price-unit">{price.unit}</small>
          </strong>
        </div>
      </div>
    </div>
  );
}

export function BookingAmount({ amount }: { amount: number }) {
  return (
    <strong className="price-amount">
      {formatNumber(amount)} <span>ر.س</span>
    </strong>
  );
}

export function ResortPriceSummary({ price }: { price: ResortPrice }) {
  const partial = price.unpriced.length > 0;
  return (
    <section className="resort-price-summary" aria-label="ملخص السعر">
      <div className="price-summary-heading">
        <span>ملخص السعر</span>
      </div>
      {price.offer && (
        <div className="applied-resort-offer">
          <Tag size={19} />
          <div>
            <strong>{price.offer.title}</strong>
            <small>
              {price.baseStayAmount === null
                ? `خصم ${formatNumber(price.offer.discount)}٪ على الإقامة`
                : `وفّرت ${formatNumber(price.savings)} ر.س على الإقامة`}
            </small>
          </div>
        </div>
      )}
      <dl className="price-breakdown">
        <div>
          <dt>
            {price.offer?.shortStay ? "سعر الإقامة الأساسي" : "الإقامة · " + nightCountLabel(price.nights)}
          </dt>
          <dd>
            {price.baseStayAmount === null ? (
              "حدد موعد إقامتك"
            ) : (
              <BookingAmount amount={price.baseStayAmount} />
            )}
          </dd>
        </div>
        {price.offer && price.baseStayAmount !== null && (
          <div className="offer-saving">
            <dt>خصم {formatNumber(price.offer.discount)}٪</dt>
            <dd>−{formatNumber(price.savings)} ر.س</dd>
          </div>
        )}
        {!price.offer && price.savings > 0 && (
          <div className="offer-saving">
            <dt>خصم العرض</dt>
            <dd>−{formatNumber(price.savings)} ر.س</dd>
          </div>
        )}
        {price.extensionHours > 0 && (
          <div>
            <dt>
              تمديد {formatNumber(price.extensionHours)} {price.extensionHours === 1 ? "ساعة" : "ساعات"}
            </dt>
            <dd>
              <BookingAmount amount={price.extensionAmount} />
            </dd>
          </div>
        )}
        <div>
          <dt>{partial ? "الإضافات المسعّرة" : "الإضافات"}</dt>
          <dd>
            {!price.hasExtras ? (
              "دون إضافات"
            ) : partial && price.extrasAmount === 0 ? (
              "بانتظار التسعير"
            ) : (
              <BookingAmount amount={price.extrasAmount} />
            )}
          </dd>
        </div>
        <div className="price-total">
          <dt>{partial ? "المجموع الجزئي" : "الإجمالي"}</dt>
          <dd>{price.total === null ? "بانتظار سعر الإقامة" : <BookingAmount amount={price.total} />}</dd>
        </div>
      </dl>
      {price.offer && (
        <p className="offer-stay-times">
          <Clock3 size={15} />
          الدخول 4 عصرًا · الخروج {price.checkoutLabel}
          {price.offer.shortStay ? " في اليوم التالي" : ""}
        </p>
      )}
      {partial && <p className="price-pending">بانتظار تسعير {price.unpriced.join("، ")}</p>}
    </section>
  );
}

export function ResortPriceAction({ price }: { price: ResortPrice | null }) {
  const prompt = !price ? "حدد موعدك" : price.offerIssue ? "راجع الموعد" : "بانتظار التسعير";
  return (
    <output className="booking-price-action">
      <small>
        سعر الإقامة{price?.offer && <span className="sticky-offer-title">{price.offer.title}</span>}
      </small>
      {price?.stayAmount == null || price.offerIssue ? (
        <strong>{prompt}</strong>
      ) : (
        <BookingAmount amount={price.stayAmount} />
      )}
    </output>
  );
}
