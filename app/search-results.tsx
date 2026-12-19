import { CalendarDays, ChevronLeft, Heart, Tag } from "lucide-react";
import { CabinMap, CabinComparison, StayComparison, ChaletMap } from "./guide-exploration";
import { getStayAvailability, type AvailabilityResult } from "./availability";
import { PROPERTIES, getProperty } from "./property-catalog";
import { stayNights } from "./booking-dates";
import { dateLabel as label, formatNumber as n } from "./format";
import { stayFacts, stayHighlights } from "./stay-summary";
import { stays, stayKey, type Stay } from "./stays";
import { nightCountLabel } from "./resort-pricing";

import { AccommodationCardPrice, getAccommodationCardPrice, eligibleCardOffers } from "./resort-price";

const ROOMS = [
  { id: "all", label: "الكل" },
  { id: "one", label: "غرفة" },
  { id: "two", label: "غرفتان" },
];
const SECTIONS = [
  { id: "first", label: "القسم الأول" },
  { id: "second", label: "القسم الثاني" },
];

export type SearchFilters = { rooms: string; section: string; sort: "recommended" | "asc" | "desc" };
export const initialFilters: SearchFilters = { rooms: "all", section: "all", sort: "recommended" };

type CardProps = {
  from: string;
  to: string;
  availability: AvailabilityResult;
  favorites: string[];
  toggleFavorite: (key: string) => void;
  openSelection: (key: string) => void;
};

export function StayCard({
  unit: c,
  from,
  to,
  availability,
  favorites,
  toggleFavorite,
  openSelection,
}: CardProps & { unit: Stay }) {
  const hasDates = !!from && !!to;
  const key = stayKey(c);
  const status = hasDates ? getStayAvailability(key, availability) : "unknown";
  const isChalet = c.property === "chalet";
  const highlights = stayHighlights[c.id];

  const offers = eligibleCardOffers(key, from, to);
  const price = <AccommodationCardPrice cabinId={key} from={from} to={to} />;
  return (
    <article className="stay-card stay-card--booking" data-unit-id={key}>
      <button
        className="favorite-button"
        onClick={() => toggleFavorite(key)}
        aria-pressed={favorites.includes(key)}
        aria-label={(favorites.includes(key) ? "إزالة من المفضلة: " : "إضافة للمفضلة: ") + c.name}
      >
        <Heart size={21} fill={favorites.includes(key) ? "currentColor" : "none"} />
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
          {hasDates && status !== "unknown" && (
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
              {offers.map((o) => (
                <span key={o.id}>
                  <Tag size={14} />
                  {o.title.replace(/^عرض /, "")} · خصم {o.discount}٪
                </span>
              ))}
            </div>
          )}
        </div>
      </button>
      <div className="stay-card-booking-row">
        {price}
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
  if (filters.sort !== "recommended") {
    const prices = new Map(
      results.map((unit) => [unit, getAccommodationCardPrice(stayKey(unit), from, to)?.amount]),
    );
    results.sort((a, b) => {
      const left = prices.get(a),
        right = prices.get(b);
      if (left === undefined) return right === undefined ? 0 : 1;
      if (right === undefined) return -1;
      return filters.sort === "desc" ? right - left : left - right;
    });
  }
  const grid = results.length ? (
    <div className="stay-grid">
      {results.map((unit) => (
        <StayCard key={stayKey(unit)} unit={unit} {...props} />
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
            onClick={() => {
              onVenue(p.id);
            }}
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
              <h2>{p.id === "resort" ? "أكواخ المنتجع" : p.id === "stay" ? "أقسام الاستراحة" : "الشاليه"}</h2>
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
