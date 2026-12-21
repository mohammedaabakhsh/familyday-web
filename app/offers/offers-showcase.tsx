"use client";

import { useState } from "react";
import { getProperty } from "../stays/property-catalog";
import { selectionName } from "../stays/stays";
import { giftChoiceLabel, giftLabel, limitedPeriod, offerServiceDetails, offerTerms } from "./limited-offers";
import type { LimitedOffer } from "./limited-offer-types";
import { useOfferAvailability } from "./offer-availability";
import { OfferBanner, OfferCard, LimitedOfferRail, useOfferStatus } from "./offer-cards";
import { findOffer, REGULAR_OFFERS } from "./offer-details";

const venues = ["resort", "stay", "chalet"] as const;
type Venue = (typeof venues)[number];
type Props = {
  selectedId?: string;
  onDetails: (id: string) => void;
  onChoose: (venue: Venue) => void;
  onChooseLimited: (id: string, unitId: string) => void;
};

function OfferTerms({ terms }: { terms: string[] }) {
  return (
    <div className="offer-terms">
      <h2>الشروط والأحكام</h2>
      <ul>
        {terms.map((term) => (
          <li key={term}>{term}</li>
        ))}
        <li>تُطبّق الشروط والأحكام.</li>
      </ul>
    </div>
  );
}

function LimitedOfferDetails({
  offer,
  onChoose,
}: {
  offer: LimitedOffer;
  onChoose: Props["onChooseLimited"];
}) {
  const [selectedId, setSelectedId] = useState("");
  const offerStatus = useOfferStatus();
  const status = offerStatus(offer);
  const unitId = offer.unitIds.length === 1 ? offer.unitIds[0] : selectedId;
  const blocked = unitId ? offerStatus(offer, unitId) : status;
  return (
    <article className="offer-showcase-detail limited-offer-detail">
      <OfferBanner offer={offer} status={status} detailed />
      <div className="offer-steps">
        <h2>تفاصيل العرض</h2>
        <ul>
          <li>
            <strong>فترة الإقامة</strong> · {limitedPeriod(offer)}
          </li>
          {offerServiceDetails(offer, unitId).map((line) => (
            <li key={line}>{line.replaceAll(" ر.س", "\u00a0ر.س")}</li>
          ))}
          {!!offer.giftChoiceCount && (
            <li>{giftChoiceLabel(offer.giftChoiceCount)} مجانًا في خطوة «الإضافات».</li>
          )}
          {offer.gifts.map((gift) => (
            <li key={gift.id}>
              <strong>{giftLabel(gift)}</strong>
              {!offer.giftChoiceCount && " مجانًا"}
              {gift.description && " · " + gift.description}
              {gift.image && <img className="offer-gift-photo" src={gift.image} loading="lazy" alt="" />}
            </li>
          ))}
          {!status && <li>اضغط «اختيار العرض» ثم حدّد موعد إقامتك.</li>}
        </ul>
        {offer.unitIds.length > 1 && (
          <label className="offer-unit-picker">
            مكان الإقامة
            <select value={unitId} onChange={(event) => setSelectedId(event.target.value)}>
              <option value="">اختر مكان الإقامة</option>
              {offer.unitIds.map((id) => {
                const unavailable = offerStatus(offer, id);
                return (
                  <option key={id} value={id} disabled={!!unavailable}>
                    {selectionName(id)}
                    {unavailable && " · " + unavailable}
                  </option>
                );
              })}
            </select>
          </label>
        )}
        <button
          type="button"
          className="primary"
          disabled={!!blocked || !unitId}
          onClick={() => onChoose(offer.id, unitId)}
        >
          {blocked || "اختيار العرض"}
        </button>
      </div>
      <OfferTerms terms={offerTerms(offer)} />
    </article>
  );
}

export default function OffersShowcase({ selectedId, onDetails, onChoose, onChooseLimited }: Props) {
  const { offers: campaigns } = useOfferAvailability();
  const selected = findOffer(selectedId, campaigns);
  const [venue, setVenue] = useState<Venue>(selected?.venue ?? "resort");
  if (selected && "unitIds" in selected)
    return <LimitedOfferDetails key={selected.id} offer={selected} onChoose={onChooseLimited} />;
  if (selected)
    return (
      <article className="offer-showcase-detail">
        <OfferBanner offer={selected} detailed />
        <div className="offer-steps">
          <h2>للاستفادة من العرض</h2>
          <ul>
            <li>العرض متاح لفترة معيّنة.</li>
            <li>
              اضغط <strong>«اختيار العرض»</strong> لعرض أماكن الإقامة.
            </li>
            <li>حدّد موعدك من أعلى النتائج، ثم اختر مكان الإقامة.</li>
            <li>
              في خطوة «الموعد والعروض»، اضغط <strong>«استعراض العروض»</strong> واختر{" "}
              <strong>«{selected.title}»</strong>.
            </li>
          </ul>
          <button type="button" className="primary" onClick={() => onChoose(selected.venue)}>
            اختيار العرض
          </button>
        </div>
        <OfferTerms terms={selected.terms} />
      </article>
    );
  const specials = campaigns.filter((offer) => offer.venue === venue);
  const visible = REGULAR_OFFERS.filter((offer) => offer.venue === venue);
  return (
    <>
      {selectedId && (
        <p className="page-intro" role="status">
          هذا العرض غير متاح حاليًا. يمكنك تصفّح العروض الأخرى.
        </p>
      )}
      <div className="offer-places" role="group" aria-label="اختر وجهة العروض">
        {venues.map((id) => {
          const place = getProperty(id)!;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={venue === id}
              className={venue === id ? "active" : ""}
              onClick={() => setVenue(id)}
            >
              {place.shortName}
              <small>{place.branch.replace(/^حي\s+/, "")}</small>
            </button>
          );
        })}
      </div>
      <LimitedOfferRail key={venue} offers={specials} onDetails={onDetails} />
      {specials.length > 0 && visible.length > 0 && <h2 className="offer-list-title">العروض المتاحة</h2>}
      {visible.length === 0 && !specials.length ? (
        <div className="empty-state">
          <h2>لا توجد عروض حاليًا</h2>
          <p>تظهر هنا عروض {getProperty(venue)?.shortName} عند توفرها</p>
        </div>
      ) : (
        <section className="offers-showcase" aria-label="عروض يوم العائلة">
          {visible.map((offer) => (
            <article key={offer.id}>
              <OfferCard offer={offer} onDetails={onDetails} />
            </article>
          ))}
        </section>
      )}
    </>
  );
}
