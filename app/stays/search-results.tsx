import { CalendarDays, ChevronLeft, Heart, Tag } from "lucide-react";
import { CabinMap, CabinComparison, StayComparison, ChaletMap } from "./guide-exploration";
import { getStayAvailability, type AvailabilityResult } from "../booking/availability";
import { PROPERTIES, getProperty } from "./property-catalog";
import { stayNights } from "../booking/booking-dates";
import { dateLabel as label, formatNumber as n } from "../format";
import { stayFacts, stayHighlights } from "./stay-summary";
import { stays, stayKey, type Stay } from "./stays";
import { nightCountLabel } from "../booking/resort-pricing";
import { useOfferStatus } from "../offers/offer-cards";
import { offerBenefit, offerHeadline, type LimitedOffer } from "../offers/limited-offers";

import {
  AccommodationCardPrice,
  getAccommodationCardPrice,
  eligibleCardOffers,
} from "../booking/resort-price";

const ROOMS = [
  { id: "all", label: "الكل" },
  { id: "one", label: "غرفة" },
  { id: "two", label: "غرفتان" },
];
const SECTIONS = [
  { id: "first", label: "القسم الأول" },
  { id: "second", label: "القسم الثاني" },
];

type SearchFilters = { rooms: string; section: string; sort: "recommended" | "asc" | "desc" };
export const initialFilters: SearchFilters = { rooms: "all", section: "all", sort: "recommended" };

type CardProps = {
  from: string;
  to: string;
  availability: AvailabilityResult;
  favorites: string[];
  toggleFavorite: (key: string) => void;
  openSelection: (key: string) => void;
};

// Use the same set of bookable plans in the sort order and in each price label.
// A fully booked campaign keeps its badge, but cannot lower the advertised price.
function cardListing(
  key: string,
  { from, to, availability }: Pick<CardProps, "from" | "to" | "availability">,
  offerStatus: ReturnType<typeof useOfferStatus>,
) {
  const offers = eligibleCardOffers(key, from, to).map((plan) => {
    const offer = plan.limited;
    const companionBooked = !!(
      from &&
      to &&
      offer?.companionId &&
      getStayAvailability(offer.companionId, availability) === "unavailable"
    );
    const status = companionBooked ? "تم الحجز" : offer ? offerStatus(offer, key) : "";
    return { plan, status };
  });
  const bookable = offers.filter(({ status }) => !status).map(({ plan }) => plan);
  return { offers, price: getAccommodationCardPrice(key, from, to, bookable) };
}

function limitedBadge(offer: LimitedOffer, unitId: string, nights: number) {
  const headline = offerHeadline(offer);
  if (offer.automaticServicePrices) {
    return headline + " " + offerBenefit(offer, { unitId, nights: nights || undefined });
  }
  if (offer.deal?.type === "second-night") {
    return offer.deal.percent === 100 ? "ليلتان بسعر ليلة" : headline + " على الليلة الثانية";
  }
  if (offer.deal?.type === "amount") return headline + " من إجمالي الإقامة";
  if (!offer.gifts.length || offer.giftChoiceCount) return headline;
  const gift = offer.gifts.length > 2 ? n(offer.gifts.length) + " هدايا مجانية" : offerBenefit(offer);
  return offer.deal ? headline + " · " + gift : gift;
}

export function StayCard({
  unit: c,
  from,
  to,
  availability,
  favorites,
  toggleFavorite,
  openSelection,
  listing,
}: CardProps & { unit: Stay; listing?: ReturnType<typeof cardListing> }) {
  const hasDates = !!from && !!to;
  const nights = stayNights(from, to);
  const key = stayKey(c);
  const status = hasDates ? getStayAvailability(key, availability) : "unknown";
  const isChalet = c.property === "chalet";
  const highlights = stayHighlights[c.id];
  const favorite = favorites.includes(key);

  const offerStatus = useOfferStatus();
  const { offers, price } = listing ?? cardListing(key, { from, to, availability }, offerStatus);
  return (
    <article className="stay-card stay-card--booking" data-unit-id={key}>
      <button
        className="favorite-button"
        onClick={() => toggleFavorite(key)}
        aria-pressed={favorite}
        aria-label={(favorite ? "إزالة من المفضلة: " : "إضافة للمفضلة: ") + c.name}
      >
        <Heart size={21} fill={favorite ? "currentColor" : "none"} />
      </button>
      <button
        className="stay-open"
        onClick={() => openSelection(key)}
        aria-label={"عرض تفاصيل " + c.name}
        aria-describedby={"facts-" + key}
      >
        <div className="stay-image">
          <img
            src={c.images[0]}
            alt={c.name}
            loading={c.id === 1 || c.id === 20 || isChalet ? "eager" : "lazy"}
          />
          {status !== "unknown" && (
            <span className={"availability-badge " + status}>
              {status === "available" ? "متاح" : "غير متاح"}
            </span>
          )}
        </div>
        <div className="stay-info" id={"facts-" + key}>
          <div className="stay-heading">
            <h3>{isChalet ? "الشاليه" : c.name}</h3>
            <span className="stay-audience">{c.suitable}</span>
          </div>
          <div className="stay-facts">
            {stayFacts(c).map(({ icon: Icon, title, value }) => (
              <span key={title}>
                <Icon size={16} aria-hidden="true" />
                {value}
              </span>
            ))}
          </div>
          {highlights.length > 0 && (
            <div className="stay-highlights">
              {highlights.map(({ icon: Icon, label }) => (
                <span key={label}>
                  <Icon size={16} aria-hidden="true" />
                  {label}
                </span>
              ))}
            </div>
          )}
          <span className="stay-card-details">عرض التفاصيل والصور</span>
          {offers.length > 0 && (
            <div className="card-matching-offers">
              {offers.map(({ plan, status }) => (
                <span key={plan.id} className={plan.limited ? "card-limited-offer" : undefined}>
                  <Tag size={14} aria-hidden="true" />
                  {plan.limited
                    ? limitedBadge(plan.limited, key, nights) + (status ? " · " + status : "")
                    : plan.title.replace(/^عرض /, "") + " · خصم " + n(plan.discount) + "٪"}
                </span>
              ))}
            </div>
          )}
        </div>
      </button>
      <div className="stay-card-booking-row">
        <AccommodationCardPrice price={price} multipleNights={nights > 1} />
        <button
          type="button"
          className="primary"
          onClick={() => openSelection(key)}
          aria-label={(status === "unavailable" ? "عرض مواعيد أخرى لـ " : "احجز الآن في ") + c.name}
        >
          {status === "unavailable" ? "عرض مواعيد أخرى" : "احجز الآن"}
          <ChevronLeft size={17} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}

type SearchProps = CardProps & {
  venue: string;
  filters: SearchFilters;
  onFilters: (filters: SearchFilters) => void;
  onDates: () => void;
  onVenue: (id: string) => void;
};
export function SearchResults({ venue, filters, onFilters, onDates, onVenue, ...props }: SearchProps) {
  const { from, to, availability } = props;
  const hasDates = !!from && !!to;
  const hasLiveResults = hasDates && availability.connection === "connected";
  const visible = stays.filter(
    (unit) => !hasLiveResults || getStayAvailability(stayKey(unit), availability) === "available",
  );
  const resultCount = (id: string) =>
    id === "all" ? visible.length : visible.filter((unit) => unit.property === id).length;
  const p = getProperty(venue);
  const results = visible.filter((unit) => {
    if (!p) return true;
    if (unit.property !== p.id) return false;
    if (p.id === "resort" && filters.rooms !== "all") return unit.rooms === (filters.rooms === "one" ? 1 : 2);
    if (p.id === "stay" && filters.section !== "all")
      return unit.id === (filters.section === "first" ? 20 : 21);
    return true;
  });
  const offerStatus = useOfferStatus();
  const listings = results.map((unit) => ({ unit, listing: cardListing(stayKey(unit), props, offerStatus) }));
  if (filters.sort !== "recommended") {
    listings.sort((a, b) => {
      const left = a.listing.price?.amount,
        right = b.listing.price?.amount;
      if (left === undefined) return right === undefined ? 0 : 1;
      if (right === undefined) return -1;
      return filters.sort === "desc" ? right - left : left - right;
    });
  }
  const grid = listings.length ? (
    <div className="stay-grid">
      {listings.map(({ unit, listing }) => (
        <StayCard key={stayKey(unit)} unit={unit} listing={listing} {...props} />
      ))}
    </div>
  ) : (
    <div className="empty-state">
      <CalendarDays size={32} />
      <h3>لا توجد أماكن متاحة لهذا الاختيار</h3>
      <button className="primary" onClick={onDates}>
        تعديل الموعد
      </button>
    </div>
  );
  return (
    <>
      {hasDates ? (
        <div className="search-date-sticky">
          <span>
            <CalendarDays size={19} />
            <strong>
              {label(from)} – {label(to)} · {nightCountLabel(stayNights(from, to))}
            </strong>
          </span>
          <button className="text-button" onClick={onDates}>
            تعديل الموعد
          </button>
        </div>
      ) : (
        <button className="secondary results-choose-date" onClick={onDates}>
          <CalendarDays size={20} />
          حدد موعد إقامتك
          <ChevronLeft size={18} />
        </button>
      )}
      <div className="section-heading search-results-title">
        <h2>{hasDates ? "نتائج البحث" : "جميع أماكن الإقامة"}</h2>
        <small>
          {hasLiveResults ? "الأماكن المتاحة" : "عدد الأماكن"} · {n(results.length)}
        </small>
      </div>
      <div className="filter-row search-destination-filters" role="group" aria-label="تصفية نتائج الوجهات">
        {[{ id: "all", shortName: "الكل" }, ...PROPERTIES.filter((p) => !p.disabled)].map((p) => (
          <button
            key={p.id}
            className={venue === p.id ? "active" : ""}
            aria-pressed={venue === p.id}
            onClick={() => onVenue(p.id)}
          >
            {p.shortName}
            <span className="search-result-count"> ({n(resultCount(p.id))})</span>
          </button>
        ))}
      </div>
      <div className="search-sort">
        <label htmlFor="price-sort">ترتيب حسب</label>
        <select
          id="price-sort"
          value={filters.sort}
          onChange={(event) => onFilters({ ...filters, sort: event.target.value as SearchFilters["sort"] })}
        >
          <option value="recommended">المقترحة</option>
          <option value="asc">السعر من الأقل إلى الأعلى</option>
          <option value="desc">السعر من الأعلى إلى الأقل</option>
        </select>
      </div>
      <div aria-live="polite">
        {p ? (
          <section className="inventory destination-results" aria-label={p.shortName + " · " + p.branch}>
            <div className="section-heading destination-results-heading">
              <h2>{p.name}</h2>
              <small>{p.branch.replace(/^حي\s+/, "")}</small>
            </div>
            {p.id === "resort" && (
              <>
                <div className="inventory-tools">
                  <CabinMap onSelect={props.openSelection} />
                  <CabinComparison />
                </div>
                <div className="filter-row result-room-filters" role="group" aria-label="عدد الغرف">
                  {ROOMS.map((item) => (
                    <button
                      key={item.id}
                      aria-pressed={filters.rooms === item.id}
                      className={filters.rooms === item.id ? "active" : ""}
                      onClick={() => onFilters({ ...filters, rooms: item.id })}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </>
            )}
            {p.id === "stay" && (
              <div className="inventory-tools">
                <StayComparison />
              </div>
            )}
            {p.id === "chalet" && (
              <div className="inventory-tools">
                <ChaletMap />
              </div>
            )}
            {p.id === "stay" && (
              <div className="filter-row section-filters" role="group" aria-label="أقسام الاستراحة">
                {[{ id: "all", label: "الكل" }, ...SECTIONS].map((item) => (
                  <button
                    key={item.id}
                    aria-pressed={filters.section === item.id}
                    className={filters.section === item.id ? "active" : ""}
                    onClick={() => onFilters({ ...filters, section: item.id })}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
            {grid}
          </section>
        ) : (
          grid
        )}
      </div>
    </>
  );
}
