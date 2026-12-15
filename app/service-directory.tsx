"use client";

import { formatNumber } from "./format";
import { useState, type ReactNode } from "react";
import { BedSingle, ChevronDown, ChevronLeft, ConciergeBell, Utensils } from "lucide-react";
import { BOOKING_ADDONS, getAllowedAddons, type BookingAddon } from "./booking-addons";
import { PackagePhotos } from "./addon-item";
import guide from "./guest-service-guide.json";
import serviceCatalog from "./resort-service-catalog.json";
import { PROPERTIES } from "./property-catalog";

const { games, cinema } = serviceCatalog.leisure;
const currency = (price: number) => formatNumber(price) + " ر.س";
const byId = new Map(BOOKING_ADDONS.map((item) => [item.id, item]));
const resort = getAllowedAddons("resort");
const decor = resort.filter((item) => item.group === "decor");
const seating = resort.filter((item) => item.variantGroup === "outdoor");
const dining = resort.filter((item) => item.variantGroup === "dining");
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
  const seatingTitle = item.variantGroup === "outdoor" ? item.title.split(" · ") : [item.title];
  const summary = (
    <>
      <span className="guide-item-name">
        <strong>{seatingTitle[0]}</strong>
        {seatingTitle[1] && <small className="guide-seating-capacity">{seatingTitle[1]}</small>}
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
  const [category, setCategory] = useState(guide.menu[0].title);
  const current = guide.menu.find((group) => group.title === category)!;
  return (
    <>
      <div className="restaurant-menu-categories" role="group" aria-label="فئات قائمة المطعم">
        {guide.menu.map((group) => (
          <button
            type="button"
            key={group.title}
            aria-pressed={category === group.title}
            onClick={() => setCategory(group.title)}
          >
            {group.title}
          </button>
        ))}
      </div>
      <ul className="guide-menu-list" aria-label={current.title}>
        {current.items.map((item) => {
          const price = "price" in item ? item.price : byId.get(item.bookingId)?.price;
          return (
            <li key={item.name}>
              <div>
                <strong>{item.name}</strong>
                {"cheesePrice" in item && item.cheesePrice && (
                  <small>مع الجبن +{currency(item.cheesePrice)}</small>
                )}
                {"description" in item && item.description && <small>{item.description}</small>}
              </div>
              {price !== undefined && <span className="guide-price">{currency(price)}</span>}
            </li>
          );
        })}
      </ul>
    </>
  );
}

function DiningTable() {
  const rows = dining.filter((item) => item.id.endsWith("-plain"));
  const inclusions = dining.find((item) => item.id.endsWith("-decorated"))!.details;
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
            <th scope="col">طاولات وكراسي</th>
            <th scope="col">مع التنسيق</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <th scope="row">{row.capacity}</th>
              <td>{currency(row.price!)}</td>
              <td>
                {currency(
                  dining.find((item) => item.capacity === row.capacity && item.id.endsWith("-decorated"))!
                    .price!,
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <h4 className="guide-dining-inclusions-title">يشمل التنسيق</h4>
      <ul className="guide-dining-inclusions">
        {inclusions.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </>
  );
}

type Service = {
  title: string;
  icon: ServiceIcon;
  subtitle?: ReactNode;
  content: ReactNode;
};
type Group = { title?: string; services: Service[] };

function leisure(chalet = false): Service[] {
  const box = byId.get(chalet ? "chalet-games-box" : "games-box")!;
  const table = byId.get("games-table")!;
  return [
    {
      title: "الألعاب المائية",
      icon: SwimRingIcon,
      subtitle: "باقة ألعاب مائية · " + currency(guide.water.price),
      content: (
        <>
          <p>تشمل {guide.water.size} ألعاب مائية للكبار والأطفال، حسب اختيارك</p>
          {guide.water.notes.map((note) => (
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
          <div className="guide-simple-item">
            <strong>{box.title}</strong>
            <span className="guide-price">{currency(box.price!)}</span>
          </div>
          {!chalet && (
            <div className="guide-simple-item">
              <div>
                <strong>{table.title}</strong>
                <small>{table.description}</small>
              </div>
              <span className="guide-price">{currency(table.price!)}</span>
            </div>
          )}
          <h4 className="guide-dining-inclusions-title">
            {chalet ? "الألعاب المشمولة في البوكس" : "الألعاب المشمولة في الباقتين"}
          </h4>
          <ul className="guide-dining-inclusions">
            {games.contents.map((game) => (
              <li key={game}>{game}</li>
            ))}
          </ul>
          {games.notes.map((note) => (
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
    title: "التنسيقات والجلسات",
    services: [
      {
        title: "التنسيقات",
        icon: CelebrationIcon,
        content: decor.map((item) => <Item key={item.id} item={item} />),
      },
      {
        title: "الجلسات الخارجية",
        icon: OutdoorSeatingIcon,
        subtitle: "جلسات لشخصين وحتى 12 شخصا",
        content: (
          <>
            {seating.map((item) => (
              <Item key={item.id} item={item} />
            ))}
            <h4 className="guide-optional-title">اختياري</h4>
            <Item item={byId.get("seating-cake")!} />
          </>
        ),
      },
      {
        title: "تجهيز طاولة الطعام",
        icon: DiningTableIcon,
        subtitle: "تجهيزات من 6 إلى 32 ضيفا",
        content: <DiningTable />,
      },
      {
        title: "جلسة السينما",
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
            <p className="guide-text">
              المواعيد ·{" "}
              {resort
                .filter((item) => item.variantGroup === "cinema")
                .map((item) => item.variantLabel)
                .join(" أو ")}
            </p>
          </>
        ),
      },
    ],
  },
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
        content: (
          <>
            <RestaurantMenu />
            <p className="guide-text">{guide.notes.barbecue}</p>
          </>
        ),
      },
    ],
  },
  {
    title: "خدمات الإقامة والترفيه",
    services: [
      ...leisure(),
      {
        title: "الطلبات الإضافية",
        icon: SuppliesIcon,
        content: resort
          .filter((item) => item.group === "essentials")
          .map((item) => <Item key={item.id} item={item} />),
      },
      { title: "غرفة السائق", icon: BedSingle, content: <p>{guide.notes.driver}</p> },
    ],
  },
];

const directory: Record<string, Group[]> = {
  resort: resortGroups,
  chalet: [{ services: leisure(true) }],
  stay: [
    {
      services: guide.restHouse.map((item) => ({
        title: item.title,
        subtitle: (
          <>
            <span className="guide-price">{currency(item.price)}</span>
            <br />
            {item.description}
          </>
        ),
        icon: item.id === "inflatable-slide" ? InflatableSlideIcon : ConciergeBell,
        content: item.image && (
          <img
            className="guide-section-photo"
            src={item.image}
            alt={item.title + " في القسم الثاني"}
            loading="lazy"
          />
        ),
      })),
    },
  ],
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
  // A saved link may name a service no longer offered at this venue.
  const active = groups.flatMap((group) => group.services).find((service) => service.title === selected);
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
