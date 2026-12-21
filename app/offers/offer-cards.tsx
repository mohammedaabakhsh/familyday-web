"use client";

import { useEffect, useRef, useState, type ReactNode, type FocusEvent } from "react";
import { ChevronLeft, ChevronRight, Gift } from "lucide-react";
import type { RegularOffer } from "./resort-offers";
import type { LimitedOffer } from "./limited-offer-types";
import { limitedPeriod, offerBenefit, offerHeadline } from "./limited-offers";
import { getProperty } from "../stays/property-catalog";
import { useOfferAvailability } from "./offer-availability";

export function revealTile(event: FocusEvent<HTMLElement>) {
  if (event.target.matches(":focus-visible"))
    event.target.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
}

type RailProps = {
  title: string;
  className: string;
  children: ReactNode[];
  onShowAll?: () => void;
};

export function OfferRail({ title, className, children, onShowAll }: RailProps) {
  const rail = useRef<HTMLDivElement>(null);
  const [previous, setPrevious] = useState(false);
  const [next, setNext] = useState(false);

  useEffect(() => {
    const row = rail.current;
    if (!row) return;
    const update = () => {
      const offset = Math.abs(row.scrollLeft);
      setPrevious(offset > 1);
      setNext(offset + row.clientWidth < row.scrollWidth - 1);
    };
    const observer = new ResizeObserver(update);
    observer.observe(row);
    row.addEventListener("scroll", update);
    return () => {
      observer.disconnect();
      row.removeEventListener("scroll", update);
    };
  }, [children.length]);

  function move(direction: number) {
    const row = rail.current;
    if (!row || row.children.length < 2) return;
    const step = row.children[1].getBoundingClientRect().left - row.children[0].getBoundingClientRect().left;
    row.scrollBy({ left: step * direction });
  }

  return (
    <section className="home-discover-section offer-rail" aria-label={title}>
      <div className="section-heading">
        <h2>{title}</h2>
        <div className="offer-rail-actions">
          {onShowAll && (
            <button type="button" className="text-button" onClick={onShowAll}>
              عرض الكل <ChevronLeft size={16} />
            </button>
          )}
          {(previous || next) && (
            <>
              <button type="button" aria-label="العرض السابق" disabled={!previous} onClick={() => move(-1)}>
                <ChevronRight size={19} />
              </button>
              <button type="button" aria-label="العرض التالي" disabled={!next} onClick={() => move(1)}>
                <ChevronLeft size={19} />
              </button>
            </>
          )}
        </div>
      </div>
      <div className={"home-offers-list " + className} ref={rail} onFocusCapture={revealTile}>
        {children}
      </div>
    </section>
  );
}

export function useOfferStatus() {
  const { isSoldOut, hasDates } = useOfferAvailability();
  return (offer: LimitedOffer, unitId?: string) => {
    if (!hasDates(offer)) return "انتهت المواعيد";
    return isSoldOut(offer, unitId) ? "تم الحجز" : "";
  };
}

type BannerOffer = LimitedOffer | RegularOffer;

function bannerSubtitle(offer: BannerOffer) {
  if ("unitIds" in offer) {
    if (
      !offer.deal &&
      !offer.companionId &&
      !offer.servicePrices &&
      !offer.automaticServicePrices &&
      !offer.giftChoiceCount &&
      offer.gifts.length
    )
      return offer.gifts.map((gift) => gift.title).join(" و");
    return offerBenefit(offer);
  }
  if (offer.days.length === 1 && offer.title.includes(offer.daysLabel)) return null;
  return offer.daysLabel.includes(" إلى ") ? "من " + offer.daysLabel : offer.daysLabel;
}

export function OfferBanner({
  offer,
  status,
  detailed = false,
}: {
  offer: BannerOffer;
  status?: string;
  detailed?: boolean;
}) {
  const subtitle = bannerSubtitle(offer);
  const Title = detailed ? "h1" : "span";
  const Banner = detailed ? "div" : "span";
  const place = getProperty(offer.venue)!;
  const limited = "unitIds" in offer;
  return (
    <Banner className={"offer-showcase-banner" + (limited ? " limited-offer-banner" : "")}>
      <img src={offer.image} alt="" loading={detailed ? "eager" : "lazy"} />
      <Banner className="offer-showcase-copy">
        <small className="offer-showcase-place">
          {place.shortName}
          {limited && <span className="limited-offer-tag">{status || "لفترة محدودة"}</span>}
        </small>
        <Title className="offer-title">{offer.title}</Title>
        <strong>
          {limited ? offerHeadline(offer) : "خصم " + offer.discount + "٪"}
          {limited && offer.deal?.type === "nightly" && <small> / ليلة</small>}
        </strong>
        {subtitle && (
          <small className="offer-showcase-days">
            {limited && offer.gifts.length > 0 && <Gift size={15} aria-hidden="true" />}
            {subtitle}
          </small>
        )}
      </Banner>
    </Banner>
  );
}

export function OfferCard({
  offer,
  status,
  onDetails,
}: {
  offer: BannerOffer;
  status?: string;
  onDetails: (id: string) => void;
}) {
  const limited = "unitIds" in offer;
  return (
    <button
      type="button"
      className="offer-banner-button"
      data-limited-offer={limited ? offer.id : undefined}
      onClick={() => onDetails(offer.id)}
    >
      <span className="offer-showcase-item">
        <OfferBanner offer={offer} status={status} />
        <span className="secondary offer-showcase-more">
          {limited && (
            <>
              <span className="sr-only">فترة الإقامة</span>
              <span className="offer-period">{limitedPeriod(offer)}</span>
            </>
          )}
          <span className="offer-more-label">مزيد من المعلومات</span>
          <ChevronLeft size={17} aria-hidden="true" />
        </span>
      </span>
    </button>
  );
}

export function LimitedOfferRail({
  offers,
  onDetails,
}: {
  offers: LimitedOffer[];
  onDetails: (id: string) => void;
}) {
  const offerStatus = useOfferStatus();
  if (!offers.length) return null;
  return (
    <OfferRail className="limited-offers-list" title="عروض حصرية لفترة محدودة">
      {offers.map((offer) => (
        <OfferCard key={offer.id} offer={offer} status={offerStatus(offer)} onDetails={onDetails} />
      ))}
    </OfferRail>
  );
}
