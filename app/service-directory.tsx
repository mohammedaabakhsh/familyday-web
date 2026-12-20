"use client";

import { formatNumber } from "./format";
import { useState, type ReactNode } from "react";
import { BedSingle, CakeSlice, ChevronDown, ChevronLeft, Utensils } from "lucide-react";
import {
  availableCapacities,
  cinemaSlots,
  diningPrices,
  diningSetups,
  driverRoom,
  essentialsInfo,
  getAllowedAddons,
  guestCount,
  resortEssentials,
  seatingCake,
  seatingExtrasLabel,
  stayEssentials,
  stayHospitality,
  staySlide,
  tableDecor,
  waterPackage,
  type BookingAddon,
} from "./booking-addons";
import { AddonPhoto, PackagePhotos } from "./addon-item";
import guide from "./guest-service-guide.json";
import serviceCatalog from "./resort-service-catalog.json";
import { PROPERTIES } from "./property-catalog";

const { games, cinema } = serviceCatalog.leisure;
const currency = (price: number) => formatNumber(price) + " ر.س";
const resort = getAllowedAddons("resort");
const decor = resort.filter((item) => item.group === "decor");
const seating = resort.filter((item) => item.variantGroup === "outdoor");
const seatingCapacityList = availableCapacities(seating)
  .map((count) => (count === 2 ? guestCount(count) : count))
  .join(" أو ");
const diningCapacityList = diningPrices.map(({ capacity }) => capacity).join(" أو ");
const venues = PROPERTIES.filter((place) => !place.disabled);
type ServiceIconProps = { size?: number; "aria-hidden"?: boolean | "true" | "false" };
type ServiceIcon = (props: ServiceIconProps) => ReactNode;

function serviceIcon(drawing: ReactNode): ServiceIcon {
  return function Icon({ size = 24, "aria-hidden": hidden }: ServiceIconProps) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden={hidden}
      >
        {drawing}
      </svg>
    );
  };
}

const CelebrationIcon = serviceIcon(
  <>
    <rect x="3" y="9" width="18" height="4" rx="1" />
    <path d="M5 13v8h14v-8M12 9v12M12 9H8a3 3 0 1 1 3-3l1 3ZM12 9h4a3 3 0 1 0-3-3l-1 3Z" />
  </>,
);
const OutdoorSeatingIcon = serviceIcon(
  <>
    <path d="M3 8c1.8-3.5 5.2-5 9-5s7.2 1.5 9 5H3Zm9 0v6M7 14h10M8 14v7m8-7v7M2 17h4m-3 0v4m15-4h4m-1 0v4" />
  </>,
);
const DiningTableIcon = serviceIcon(
  <>
    <rect x="5" y="6" width="14" height="5" rx="1" />
    <path d="M7 11v10m10-10v10M2 12v5h4m-4 0v4m20-9v5h-4m4 0v4" />
  </>,
);
const CinemaScreenIcon = serviceIcon(
  <>
    <rect x="3" y="3" width="18" height="14" rx="1.5" />
    <path d="m10 7 5 3-5 3V7Zm2 10v4m-5 0h10" />
  </>,
);
const DallahIcon = serviceIcon(
  <>
    <path d="M10 4h5m-2.5-2v2M9 6h7l-1 3c3 2 4 4.5 3 8-.7 2.5-2.5 4-5.5 4S7 19 7 16c0-2 1-4 3-7L9 6Z" />
    <path d="M8 12c-2-.3-4-2.3-6-5l1.5 7c.5 2 2 3 4 3m10-7c4-2 5 2 4 4-.5 1.3-1.6 2-3 2" />
  </>,
);
const SwimRingIcon = serviceIcon(
  <>
    <circle cx="12" cy="12" r="9" />
    <circle cx="12" cy="12" r="4" />
    <path d="m5.5 5.5 3.7 3.7m5.6 5.6 3.7 3.7m0-13-3.7 3.7m-5.6 5.6-3.7 3.7" />
  </>,
);
const DiceIcon = serviceIcon(
  <>
    <rect x="3" y="3" width="18" height="18" rx="3" />
    <path d="M7.5 7.5h.01m9 0h.01m-4.5 4.5h.01m-4.5 4.5h.01m9 0h.01" strokeWidth="3" />
  </>,
);
const SuppliesIcon = serviceIcon(
  <>
    <path d="m8 3 4 3 4-3 4 3 3 6-4 2-2-4v11H7V10l-2 4-4-2 3-6 4-3Z" />
    <path d="m8 3 5 10m3-10-5 10M7 13h10m-5 0-2 4m2-4 2 4" />
  </>,
);
const InflatableSlideIcon = serviceIcon(
  <>
    <path d="M2 21h20M4 21V7a2 2 0 0 1 2-2h5v4c0 3 2 5 5 8l3 4M4 9h4m-4 4h4m-4 4h4M8 5V3h3v2M11 5h3v4c0 2 2 5 4 7l3 3v2" />
    <path d="M8 21V9" />
  </>,
);

function Item({ item }: { item: BookingAddon }) {
  const [open, setOpen] = useState(false);
  const hasPhoto = Boolean(item.photos?.length || item.image);
  const isSeating = item.variantGroup === "outdoor";
  const summary = (
    <>
      <span className="guide-item-name">
        <strong>{isSeating ? item.variantLabel : item.title}</strong>
        {isSeating && item.capacity && (
          <small className="guide-seating-capacity">{guestCount(item.capacity)}</small>
        )}
        {item.description && <small>{item.description}</small>}
      </span>
      {item.price !== undefined && <span className="guide-price">{currency(item.price)}</span>}
    </>
  );
  if (!hasPhoto && !item.note && !item.details.length)
    return <div className="guide-simple-item">{summary}</div>;
  return (
    <details className="guide-item" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary>
        {summary}
        <ChevronDown className="guide-chevron" size={15} />
      </summary>
      {open && (
        <div className="guide-item-body">
          {item.photos && <PackagePhotos title={item.title} photos={item.photos} />}
          {!item.photos && item.image && (
            <img className="guide-section-photo" src={item.image} alt={item.title} loading="lazy" />
          )}
          {item.details.length > 0 && (
            <ul>
              {item.details.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
          )}
          {item.note && <p>{item.note}</p>}
        </div>
      )}
    </details>
  );
}

function RestaurantMenu() {
  const [current, setCurrent] = useState(guide.menu[0]);
  return (
    <>
      <p>سيصلك رابط الطلب من المطعم أثناء إقامتك.</p>
      <div className="restaurant-menu-categories" role="group" aria-label="فئات قائمة المطعم">
        {guide.menu.map((group) => (
          <button
            type="button"
            key={group.title}
            aria-pressed={current === group}
            onClick={() => setCurrent(group)}
          >
            {group.title}
          </button>
        ))}
      </div>
      <ul className="guide-menu-list" aria-label={current.title}>
        {current.items.map((item) => (
          <li key={item.name}>
            <div>
              <strong>{item.name}</strong>
              {"description" in item && item.description && <small>{item.description}</small>}
            </div>
            <span className="guide-price">{currency(item.price)}</span>
          </li>
        ))}
      </ul>
      {"note" in current && current.note && <p className="guide-text">{current.note}</p>}
    </>
  );
}

function DiningTable() {
  return (
    <>
      <img
        className="guide-section-photo"
        src={guide.diningImage}
        alt="تنسيق طاولة الطعام الخارجية في المنتجع"
        loading="lazy"
      />
      <table className="guide-pricing-table">
        <caption>تجهيز طاولات الطعام</caption>
        <thead>
          <tr>
            <th scope="col">عدد الضيوف</th>
            {diningSetups.map(({ key, label }) => (
              <th scope="col" key={key}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {diningPrices.map((row) => (
            <tr key={row.capacity}>
              <th scope="row">{row.capacity}</th>
              {diningSetups.map(({ key }) => (
                <td key={key}>{currency(row[key])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <h4 className="guide-subheading">يشمل التنسيق</h4>
      <ul className="guide-inclusions">
        {tableDecor.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </>
  );
}

type Service = {
  title: string;
  previousTitle?: string;
  icon: ServiceIcon;
  subtitle?: ReactNode;
  content: ReactNode;
};
type Group = { title?: string; services: Service[] };

function essentialsService(items: BookingAddon[]): Service {
  return {
    title: essentialsInfo.title,
    subtitle: essentialsInfo.hint,
    icon: SuppliesIcon,
    content: items.map((item) => <Item key={item.id} item={item} />),
  };
}

function leisure(venue: "resort" | "chalet"): Service[] {
  const chalet = venue === "chalet";
  const options = getAllowedAddons(venue).filter((item) => item.group === "games");
  return [
    {
      title: "الألعاب المائية",
      icon: SwimRingIcon,
      subtitle: waterPackage.title + " · " + currency(waterPackage.price),
      content: (
        <>
          <p>{waterPackage.description}</p>
          {chalet &&
            waterPackage.details.map((note) => (
              <p key={note} className="guide-text">
                {note}
              </p>
            ))}
        </>
      ),
    },
    {
      title: "الألعاب الترفيهية",
      icon: DiceIcon,
      subtitle: chalet ? undefined : "بوكس ألعاب أو طاولة مع البوكس",
      content: (
        <>
          <img
            className="guide-section-photo"
            src={games.image}
            alt="الألعاب الجماعية المشمولة في البوكس"
            loading="lazy"
          />
          {options.map((item) => (
            <div key={item.id} className="guide-simple-item">
              <div>
                <strong>{item.title}</strong>
                {!chalet && <small>{item.description}</small>}
              </div>
              <span className="guide-price">{currency(item.price!)}</span>
            </div>
          ))}
          <h4 className="guide-subheading">
            {chalet ? "الألعاب المشمولة في البوكس" : "الألعاب المشمولة في الباقتين"}
          </h4>
          <ul className="guide-inclusions">
            {games.contents.map((game) => (
              <li key={game}>{game}</li>
            ))}
          </ul>
          {chalet &&
            games.notes.map((note) => (
              <p key={note} className="guide-text">
                {note}
              </p>
            ))}
        </>
      ),
    },
  ];
}

const resortGroups: Group[] = [
  {
    title: "الضيافة والمطعم",
    services: [
      {
        title: "باقات الضيافة",
        icon: DallahIcon,
        content: resort
          .filter((item) => item.group === "hospitality")
          .map((item) => <Item key={item.id} item={item} />),
      },
      {
        title: "المطعم",
        icon: Utensils,
        subtitle: guide.restaurantHours,
        content: <RestaurantMenu />,
      },
    ],
  },
  {
    title: "التنسيقات والجلسات",
    services: [
      {
        title: "تنسيقات المناسبات",
        previousTitle: "التنسيقات",
        icon: CelebrationIcon,
        content: decor.map((item) => <Item key={item.id} item={item} />),
      },
      {
        title: "الجلسات الخارجية",
        icon: OutdoorSeatingIcon,
        subtitle: `جلسات ل${seatingCapacityList} شخصًا`,
        content: (
          <>
            {seating.map((item) => (
              <Item key={item.id} item={item} />
            ))}
            <section className="guide-seating-extra">
              <h4>
                <CakeSlice size={18} aria-hidden="true" />
                {seatingExtrasLabel}
              </h4>
              <Item item={seatingCake} />
            </section>
          </>
        ),
      },
      {
        title: "تجهيز طاولة الطعام",
        icon: DiningTableIcon,
        subtitle: `تجهيزات لـ ${diningCapacityList} ضيفًا`,
        content: <DiningTable />,
      },
      {
        title: cinema.title,
        icon: CinemaScreenIcon,
        subtitle: cinema.duration + " في المساحة الخاصة بالكوخ · " + currency(cinema.price),
        content: (
          <>
            <img
              className="guide-section-photo"
              src={cinema.image}
              alt="جلسة السينما الخارجية في المنتجع"
              loading="lazy"
            />
            <ul className="guide-bullets">
              {cinema.contents.map((text) => (
                <li key={text}>{text}</li>
              ))}
            </ul>
            <h4 className="guide-subheading">المواعيد المتاحة</h4>
            <ul className="guide-bullets">
              {cinemaSlots.map(({ id, description }) => (
                <li key={id}>{description}</li>
              ))}
            </ul>
          </>
        ),
      },
    ],
  },
  {
    title: "خدمات الإقامة والترفيه",
    services: [
      ...leisure("resort"),
      essentialsService(resortEssentials),
      {
        title: driverRoom.title,
        icon: BedSingle,
        content: <p>غرفة السائق مجانية {driverRoom.description}</p>,
      },
    ],
  },
];

const stayServices: Service[] = [
  {
    title: stayHospitality.title,
    icon: DallahIcon,
    subtitle: <span className="guide-price">{currency(stayHospitality.price)}</span>,
    content: (
      <ul className="guide-bullets">
        {stayHospitality.details.map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ul>
    ),
  },
  {
    title: staySlide.title,
    icon: InflatableSlideIcon,
    subtitle: (
      <>
        <span className="guide-price">{currency(staySlide.price)}</span>
        <br />
        {guide.staySlide.description}
      </>
    ),
    content: <AddonPhoto title={staySlide.title} src={staySlide.image} width={720} height={720} />,
  },
  essentialsService(stayEssentials),
];

const directory: Record<string, Group[]> = {
  resort: resortGroups,
  chalet: [{ services: leisure("chalet") }],
  stay: [{ services: stayServices }],
};

type Props = {
  venue: string;
  selected: string | null;
  onVenueChange: (venue: string) => void;
  onSelect: (title: string | null) => void;
};

function ServiceDetail({ service }: { service: Service }) {
  const { icon: Icon, title, subtitle, content } = service;
  return (
    <div className="guide-service-selected">
      <div className="guide-service-title">
        <Icon size={26} aria-hidden="true" />
        <div>
          <h3>{title}</h3>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>
      <div className="guide-content">{content}</div>
    </div>
  );
}

export default function ServiceDirectory({ venue, selected, onVenueChange, onSelect }: Props) {
  const place = venues.find((entry) => entry.id === venue) ?? venues[0];
  const groups = directory[place.id];
  // Keep saved links working when a service is renamed.
  const active = groups
    .flatMap((group) => group.services)
    .find((service) => service.title === selected || service.previousTitle === selected);
  return (
    <div className="service-directory">
      <div className="guide-venues" role="group" aria-label="وجهة الخدمات">
        {venues.map((entry) => (
          <button
            type="button"
            key={entry.id}
            aria-pressed={entry.id === place.id}
            onClick={() => onVenueChange(entry.id)}
          >
            <strong>{entry.shortName}</strong>
            <small className="guide-venue-branch">فرع {entry.branch.replace(/^حي\s+/, "")}</small>
          </button>
        ))}
      </div>
      {!active && <p className="guide-booking-hint">يمكنك اختيار بعض الخدمات أثناء الحجز حسب مكان الإقامة</p>}
      <section key={place.id} aria-label={"خدمات " + place.shortName}>
        {active ? (
          <ServiceDetail key={active.title} service={active} />
        ) : (
          <div className="guide-service-list">
            {groups.map((group) => {
              const rows = group.services.map(({ title, icon: Icon }) => (
                <button
                  type="button"
                  key={title}
                  className="guide-service-row"
                  onClick={() => onSelect(title)}
                >
                  <Icon size={23} aria-hidden="true" />
                  <strong>{title}</strong>
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
              ));
              return group.title ? (
                <section key={group.title} className="guide-service-group">
                  <h3>{group.title}</h3>
                  <div className="guide-service-group-rows">{rows}</div>
                </section>
              ) : (
                rows
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
