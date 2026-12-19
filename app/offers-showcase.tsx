"use client";

import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import { getProperty } from "./property-catalog";
import { standardOfferTerms, RESORT_OFFERS, type ResortOfferId } from "./resort-offers";
import { OTHER_OFFERS } from "./stay-pricing";
import cabins from "./cabins.json";

const venues = ["resort", "stay", "chalet"] as const;
type Venue = (typeof venues)[number];
type Props = {
  selectedId?: string;
  onDetails: (id: string) => void;
  onResortChoose: (id: ResortOfferId) => void;
  onOtherChoose: (venue: "stay" | "chalet") => void;
};

const offers = [
  ...RESORT_OFFERS.map((offer) => ({
    ...offer,
    venue: "resort" as const,
    image: offer.image ?? cabins.find((c) => c.id === 1)!.images[0],
  })),
  ...OTHER_OFFERS.map((offer) => ({
    ...offer,
    terms: standardOfferTerms(offer.daysLabel),
  })),
];

type Offer = (typeof offers)[number];

function OfferBanner({ offer, detailed = false }: { offer: Offer; detailed?: boolean }) {
  const place = getProperty(offer.venue)!;
  const Title = detailed ? "h1" : "span";
  const Banner = detailed ? "div" : "span";
  return (
    <Banner className="offer-showcase-banner">
      <img src={offer.image} alt="" loading={detailed ? "eager" : "lazy"} />
      <Banner className="offer-showcase-copy">
        <small>
          {place.shortName} · {place.branch}
        </small>
        <Title className="offer-title">{offer.title}</Title>
        <strong>خصم {offer.discount}٪</strong>
        <small className="offer-showcase-days">{offer.daysLabel}</small>
      </Banner>
    </Banner>
  );
}

export default function OffersShowcase({ selectedId, onDetails, onResortChoose, onOtherChoose }: Props) {
  const selected = offers.find((offer) => offer.id === selectedId);
  const [venue, setVenue] = useState<Venue>(selected?.venue ?? "resort");
  if (selected)
    return (
      <article className="offer-showcase-detail">
        <OfferBanner offer={selected} detailed />
        <div className="offer-steps">
          <h2>للاستفادة من العرض</h2>
          <ul>
            <li>
              اضغط <strong>«اختيار العرض»</strong> لعرض أماكن الإقامة.
            </li>
            <li>حدّد موعدك من أعلى النتائج، ثم اختر مكان الإقامة.</li>
            <li>
              في خطوة الموعد، اضغط <strong>«استعراض العروض»</strong> واختر <strong>«{selected.title}»</strong>
              .
            </li>
          </ul>
          <button
            type="button"
            className="primary"
            onClick={() =>
              selected.venue === "resort" ? onResortChoose(selected.id) : onOtherChoose(selected.venue)
            }
          >
            اختيار العرض
          </button>
        </div>
        <div className="offer-terms">
          <h2>الشروط والأحكام</h2>
          <ul>
            {selected.terms.map((term) => (
              <li key={term}>{term}</li>
            ))}
          </ul>
        </div>
      </article>
    );
  const visible = offers.filter((offer) => offer.venue === venue);
  return (
    <>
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
      {visible.length === 0 ? (
        <div className="empty-state">
          <h2>لا توجد عروض حاليًا</h2>
          <p>تظهر هنا عروض {getProperty(venue)?.shortName} عند توفرها</p>
        </div>
      ) : (
        <section className="offers-showcase" aria-label="عروض يوم العائلة">
          {visible.map((offer) => (
            <article key={offer.id}>
              <button type="button" className="offer-banner-button" onClick={() => onDetails(offer.id)}>
                <span className="offer-showcase-item">
                  <OfferBanner offer={offer} />
                  <span className="secondary offer-showcase-more">
                    مزيد من المعلومات <ChevronLeft size={17} aria-hidden="true" />
                  </span>
                </span>
              </button>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
