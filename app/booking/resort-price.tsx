import { formatAddonPrice, formatNumber } from "../format";
import { bookingPlanIssue, getNightlyRate, plansForUnit, type ResortPrice } from "./resort-pricing";
import { Tag, Clock3 } from "lucide-react";
import { stayNights } from "./booking-dates";
import { lineValue, type SummaryLine } from "./review-lines";
import { limitedStayAmount, requiredNights } from "../offers/limited-offers";

// Use the same eligibility check as the date picker for every night of the stay.
export function eligibleCardOffers(cabinId: string, from = "", to = "") {
  return plansForUnit(cabinId).filter((plan) => !(from || to) || !bookingPlanIssue(plan, from, to));
}

export function getAccommodationCardPrice(
  cabinId: string,
  from = "",
  to = "",
  offers = eligibleCardOffers(cabinId, from, to),
) {
  const base = getNightlyRate(cabinId);
  if (base === null) return null;
  // An undated card quotes a single night or short stay. Two-night incentives
  // remain visible as badges until the guest selects two consecutive nights.
  const nights = stayNights(from, to) || 1;
  let amount = base;
  let unit = "/ ليلة";
  for (const plan of offers) {
    if (plan.limited && requiredNights(plan.limited) > nights) continue;
    const rate = plan.limited
      ? Math.round((limitedStayAmount(plan.limited, base, nights) * 100) / nights) / 100
      : (Math.round(base * 100) - Math.round(base * plan.discount)) / 100;
    if (rate < amount) {
      amount = rate;
      unit = plan.shortStay ? "/ 10 ساعات" : "/ ليلة";
    }
  }
  return { base, amount, unit };
}

export function AccommodationCardPrice({
  price,
  multipleNights,
}: {
  price: ReturnType<typeof getAccommodationCardPrice>;
  multipleNights: boolean;
}) {
  if (!price) return null;
  return (
    <div className="stay-price">
      <div>
        <small className="card-price-prefix">{multipleNights ? "متوسط سعر الليلة" : "يبدأ من"}</small>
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

export function ResortPriceSummary({
  price,
  summaryLines,
}: {
  price: ResortPrice;
  summaryLines: SummaryLine[];
}) {
  const partial = price.unpriced.length > 0;
  const limited = price.offer?.limited;
  return (
    <section className="resort-price-summary" aria-label="ملخص السعر">
      <div className="price-summary-heading">
        <span>ملخص السعر</span>
      </div>
      {price.offer && (
        <div className="applied-resort-offer">
          <Tag size={19} />
          <div>
            <strong>
              {limited ? "عرض لفترة محدودة · " : ""}
              {price.offer.title}
            </strong>
            {price.savings > 0 && <small>وفّرت {formatNumber(price.savings)} ر.س على الإقامة</small>}
          </div>
        </div>
      )}
      <dl className="price-breakdown">
        {summaryLines.map((line) => (
          <div key={line.kind + ":" + (line.id ?? line.title)} data-kind={line.kind}>
            <dt>{line.title}</dt>
            <dd>
              {line.amount !== undefined && line.amount > 0 ? (
                <BookingAmount amount={line.amount} />
              ) : (
                <span className={line.amount === 0 ? "price-amount" : undefined}>{lineValue(line)}</span>
              )}
              {line.originalPrice !== undefined && (
                <small className="price-before-offer">
                  بدلًا من <del>{formatAddonPrice(line.originalPrice)}</del>
                </small>
              )}
            </dd>
          </div>
        ))}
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
    </section>
  );
}

export function ResortPriceAction({ price }: { price: ResortPrice | null }) {
  const prompt = !price ? "حدد موعدك" : price.offerIssue ? "راجع الموعد" : "بانتظار التسعير";
  return (
    <output className="booking-price-action">
      <small>
        {price?.autoServices.length ? "إجمالي العرض" : "سعر الإقامة"}
        {price?.offer && <span className="sticky-offer-title">{price.offer.title}</span>}
      </small>
      {price?.total == null || price.offerIssue ? (
        <strong>{prompt}</strong>
      ) : (
        <BookingAmount amount={price.total} />
      )}
    </output>
  );
}
