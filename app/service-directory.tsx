"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { BedSingle, ChevronDown, ChevronLeft, ChevronRight, ConciergeBell, Utensils } from "lucide-react";
import { BOOKING_ADDONS, type BookingAddon } from "./booking-addons";
import { PackagePhotos } from "./addon-item";
import guide from "./guest-service-guide.json";
import serviceCatalog from "./resort-service-catalog.json";
import { PROPERTIES } from "./property-catalog";

const { games, cinema } = serviceCatalog.leisure;
const currency = (price: number) => price.toLocaleString("ar-SA-u-nu-latn") + " ر.س";
const byId = new Map(BOOKING_ADDONS.map(item => [item.id, item]));
const resort = BOOKING_ADDONS.filter(item => item.property === "resort");
const decor = resort.filter(item => item.group === "decor");
const seating = resort.filter(item => item.variantGroup === "outdoor");
const dining = resort.filter(item => item.variantGroup === "dining");
const venues = PROPERTIES.filter(place => !place.disabled);
const ServiceSelection = createContext<{ selected: string | null; select: (title: string | null) => void }>({ selected: null, select: () => {} });

type ServiceIconProps = {size?: number; "aria-hidden"?: boolean | "true" | "false"};
type ServiceIcon = (props: ServiceIconProps) => ReactNode;

function serviceIcon(drawing: ReactNode): ServiceIcon {
  return function Icon({size=24, "aria-hidden": hidden}: ServiceIconProps) {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden={hidden}>{drawing}</svg>;
  };
}

const CelebrationIcon = serviceIcon(<><rect x="3" y="9" width="18" height="4" rx="1"/><path d="M5 13v8h14v-8M12 9v12M12 9H8a3 3 0 1 1 3-3l1 3ZM12 9h4a3 3 0 1 0-3-3l-1 3Z"/></>);
const OutdoorSeatingIcon = serviceIcon(<><path d="M3 8c1.8-3.5 5.2-5 9-5s7.2 1.5 9 5H3Zm9 0v6M7 14h10M8 14v7m8-7v7M2 17h4m-3 0v4m15-4h4m-1 0v4"/></>);
const DiningTableIcon = serviceIcon(<><rect x="5" y="6" width="14" height="5" rx="1"/><path d="M7 11v10m10-10v10M2 12v5h4m-4 0v4m20-9v5h-4m4 0v4"/></>);
const CinemaScreenIcon = serviceIcon(<><rect x="3" y="3" width="18" height="14" rx="1.5"/><path d="m10 7 5 3-5 3V7Zm2 10v4m-5 0h10"/></>);
const DallahIcon = serviceIcon(<><path d="M10 4h5m-2.5-2v2M9 6h7l-1 3c3 2 4 4.5 3 8-.7 2.5-2.5 4-5.5 4S7 19 7 16c0-2 1-4 3-7L9 6Z"/><path d="M8 12c-2-.3-4-2.3-6-5l1.5 7c.5 2 2 3 4 3m10-7c4-2 5 2 4 4-.5 1.3-1.6 2-3 2"/></>);
const SwimRingIcon = serviceIcon(<><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m5.5 5.5 3.7 3.7m5.6 5.6 3.7 3.7m0-13-3.7 3.7m-5.6 5.6-3.7 3.7"/></>);
const DiceIcon = serviceIcon(<><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7.5 7.5h.01m9 0h.01m-4.5 4.5h.01m-4.5 4.5h.01m9 0h.01" strokeWidth="3"/></>);
const SuppliesIcon = serviceIcon(<><path d="m8 3 4 3 4-3 4 3 3 6-4 2-2-4v11H7V10l-2 4-4-2 3-6 4-3Z"/><path d="m8 3 5 10m3-10-5 10M7 13h10m-5 0-2 4m2-4 2 4"/></>);
const InflatableSlideIcon = serviceIcon(<><path d="M2 21h20M4 21V7a2 2 0 0 1 2-2h5v4c0 3 2 5 5 8l3 4M4 9h4m-4 4h4m-4 4h4M8 5V3h3v2M11 5h3v4c0 2 2 5 4 7l3 3v2"/><path d="M8 21V9"/></>);

function Section({ title, subtitle, icon: Icon, children }: {
  title: string; subtitle?: ReactNode; icon: ServiceIcon; children: ReactNode;
}) {
  const { selected, select } = useContext(ServiceSelection);
  if (selected === null) return <button type="button" className="guide-service-row" onClick={() => select(title)}>
    <Icon size={23} aria-hidden="true" /><strong>{title}</strong><ChevronLeft size={18} aria-hidden="true"/>
  </button>;
  if (selected !== title) return null;
  return <div className="guide-service-detail">
    <button type="button" className="guide-service-back" onClick={() => select(null)}><ChevronRight size={19}/>جميع الخدمات</button>
    <div className="guide-service-title"><Icon size={26} aria-hidden="true"/><div><h3>{title}</h3>{subtitle && <p>{subtitle}</p>}</div></div>
    <div className="guide-content">{children}</div>
  </div>;
}

function ServiceGroup({ title, children }: {title:string;children:ReactNode}) {
  const { selected } = useContext(ServiceSelection);
  if (selected !== null) return <>{children}</>;
  return <section className="guide-service-group">
    <h3>{title}</h3>
    <div className="guide-service-group-rows">{children}</div>
  </section>;
}

function Item({ item }: { item: BookingAddon }) {
  const [open, setOpen] = useState(false);
  const hasPhoto = Boolean(item.photos?.length || item.image);
  const seatingTitle = item.variantGroup === "outdoor" ? item.title.split(" · ") : [item.title];
  const summary = <>
    <span className="guide-item-name"><strong>{seatingTitle[0]}</strong>{seatingTitle[1] && <small className="guide-seating-capacity">{seatingTitle[1]}</small>}{item.description && <small>{item.description}</small>}</span>
    {item.price !== undefined && <span className="guide-price">{currency(item.price)}</span>}
  </>;
  if (!hasPhoto && !item.note && !item.details.length) return <div className="guide-simple-item">{summary}</div>;
  return <details className="guide-item" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>{summary}<ChevronDown className="guide-chevron" size={15} /></summary>
    {open && <div className="guide-item-body">
      {item.photos && <PackagePhotos title={item.title} photos={item.photos} />}
      {!item.photos && item.image && <img className="guide-section-photo" src={item.image} alt={item.title} loading="lazy" />}
      {item.details.length > 0 && <ul>{item.details.map(text => <li key={text}>{text}</li>)}</ul>}
      {item.note && <p>{item.note}</p>}
    </div>}
  </details>;
}

function RestaurantMenu() {
  const [category, setCategory] = useState(guide.menu[0].title);
  const current = guide.menu.find(group => group.title === category)!;
  return <>
    <div className="restaurant-menu-categories" role="group" aria-label="فئات قائمة المطعم">
      {guide.menu.map(group => <button type="button" key={group.title} aria-pressed={category===group.title} onClick={()=>setCategory(group.title)}>{group.title}</button>)}
    </div>
    <ul className="guide-menu-list" aria-label={current.title}>{current.items.map(item => {
      const price = "price" in item ? item.price : byId.get(item.bookingId)?.price;
      return <li key={item.name}><div><strong>{item.name}</strong>
        {"cheesePrice" in item && item.cheesePrice && <small>مع الجبن +{currency(item.cheesePrice)}</small>}
        {"description" in item && item.description && <small>{item.description}</small>}
      </div>{price !== undefined && <span className="guide-price">{currency(price)}</span>}</li>;
    })}</ul>
  </>;
}

function DiningTable() {
  const rows = dining.filter(item => item.id.endsWith("-plain"));
  const inclusions = dining.find(item => item.id.endsWith("-decorated"))!.details;
  return <>
    <img className="guide-section-photo" src={guide.diningImage} alt="تنسيق طاولة الطعام الخارجية في المنتجع" loading="lazy" />
    <table className="guide-pricing-table"><caption>تجهيز طاولات الطعام</caption>
      <thead><tr><th scope="col">عدد الضيوف</th><th scope="col">طاولات وكراسي</th><th scope="col">مع التنسيق</th></tr></thead>
      <tbody>{rows.map(row => <tr key={row.id}><th scope="row">{row.capacity}</th><td>{currency(row.price!)}</td>
        <td>{currency(dining.find(item => item.capacity === row.capacity && item.id.endsWith("-decorated"))!.price!)}</td></tr>)}</tbody>
    </table><h4 className="guide-dining-inclusions-title">يشمل التنسيق</h4><ul className="guide-dining-inclusions">{inclusions.map(item => <li key={item}>{item}</li>)}</ul>
  </>;
}

function Leisure({ chalet = false }: {chalet?: boolean}) {
  const box = byId.get("games-box")!;
  const table = byId.get("games-table")!;
  return <>
    <Section title="الألعاب المائية" subtitle={"باقة ألعاب مائية · " + currency(guide.water.price)} icon={SwimRingIcon}>
      <p>تشمل {guide.water.size} ألعاب مائية للكبار والأطفال، حسب اختيارك</p>
    </Section>
    <Section title="الألعاب الترفيهية" subtitle={chalet ? undefined : "بوكس ألعاب أو طاولة مع البوكس"} icon={DiceIcon}>
      <img className="guide-section-photo" src={games.image} alt="الألعاب الجماعية المشمولة في البوكس" loading="lazy" />
      <div className="guide-simple-item"><strong>{box.title}</strong><span className="guide-price">{currency(box.price!)}</span></div>
      {!chalet && <div className="guide-simple-item"><div><strong>{table.title}</strong><small>{table.description}</small></div><span className="guide-price">{currency(table.price!)}</span></div>}
      <h4 className="guide-dining-inclusions-title">{chalet ? "الألعاب المشمولة في البوكس" : "الألعاب المشمولة في الباقتين"}</h4><ul className="guide-dining-inclusions">{games.contents.map(game => <li key={game}>{game}</li>)}</ul>
    </Section>
  </>;
}

function ResortGuide() {
  const cake = byId.get("seating-cake")!;
  return <>
    <ServiceGroup title="التنسيقات والجلسات">
    <Section title="التنسيقات" icon={CelebrationIcon}>
      {decor.map(item => <Item key={item.id} item={item} />)}
    </Section>
    <Section title="الجلسات الخارجية" subtitle="جلسات لشخصين وحتى 12 شخصا" icon={OutdoorSeatingIcon}>
      {seating.map(item => <Item key={item.id} item={item} />)}
      <h4 className="guide-optional-title">اختياري</h4>
      <Item item={cake} />
    </Section>
    <Section title="تجهيز طاولة الطعام" subtitle="تجهيزات من 6 إلى 32 ضيفا" icon={DiningTableIcon}><DiningTable /></Section>
    <Section title="جلسة السينما" subtitle={cinema.duration + " في المساحة الخاصة بالكوخ · " + currency(cinema.price)} icon={CinemaScreenIcon}>
      <img className="guide-section-photo" src={cinema.image} alt="جلسة السينما الخارجية في المنتجع" loading="lazy" />
      <ul className="guide-bullets">{cinema.contents.map(text => <li key={text}>{text}</li>)}</ul>
    </Section>
    </ServiceGroup>
    <ServiceGroup title="الضيافة والمطعم">
    <Section title="باقات الضيافة" icon={DallahIcon}>
      {resort.filter(item => item.group === "hospitality").map(item => <Item key={item.id} item={item} />)}
    </Section>
    <Section title="المطعم" subtitle={guide.restaurantHours} icon={Utensils}>
      <RestaurantMenu /><p className="guide-text">{guide.notes.barbecue}</p>
    </Section>
    </ServiceGroup>
    <ServiceGroup title="خدمات الإقامة والترفيه">
    <Leisure />
    <Section title="الطلبات الإضافية" icon={SuppliesIcon}>
      {resort.filter(item => item.group === "essentials" && !item.variantGroup).map(item => <Item key={item.id} item={{...item, description:undefined}} />)}
    </Section>
    <Section title="غرفة السائق" icon={BedSingle}><p>تتوفر غرفة للسائق حسب التوفر</p></Section>
    </ServiceGroup>
  </>;
}

export default function ServiceDirectory({ venue, onVenueChange }: {venue: string; onVenueChange: (venue: string) => void}) {
  const place = venues.find(entry => entry.id === venue) ?? venues[0];
  const [selection,setSelection]=useState<{venue:string;title:string|null}>({venue:place.id,title:null});
  const selected=selection.venue===place.id?selection.title:null;
  const select=(title:string|null)=>setSelection({venue:place.id,title});
  return <div className="service-directory">
    <div className="guide-venues" role="group" aria-label="وجهة الخدمات">{venues.map(entry =>
      <button type="button" key={entry.id} aria-pressed={entry.id === place.id} onClick={() => {setSelection({venue:entry.id,title:null});onVenueChange(entry.id);}}>
        <small>خدمات</small><strong>{entry.shortName}</strong><small className="guide-venue-branch">فرع {entry.branch.replace(/^حي\s+/,"")}</small>
      </button>)}</div>
    {selected===null&&<p className="guide-booking-hint">استعرض خدماتنا وأضف ما يناسبك أثناء الحجز</p>}
    <section key={place.id} aria-label={"خدمات "+place.shortName}>
      <ServiceSelection.Provider value={{selected,select}}><div className={selected===null?"guide-service-list":"guide-service-selected"}>
      {place.id === "resort" ? <ResortGuide /> : place.id === "chalet" ? <Leisure chalet /> : guide.restHouse.map(item =>
        <Section key={item.id} title={item.title} subtitle={<><span className="guide-price">{item.priceLabel}</span><br/>{item.description}</>} icon={item.id === "inflatable-slide" ? InflatableSlideIcon : ConciergeBell}>
          {item.image && <img className="guide-section-photo" src={item.image} alt={item.title + " في القسم الثاني"} loading="lazy" />}
        </Section>)}</div></ServiceSelection.Provider>
    </section>
  </div>;
}
