import { type ReactNode, useEffect, useRef, useState } from "react";
import {
  Bell,
  Gift,
  Building2,
  Waves,
  ChevronLeft,
  CalendarDays,
  Search,
  Home,
  TreePalm,
  Phone,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetDescription,
  SheetClose,
  SheetTrigger,
} from "@/components/ui/sheet";
import { LOYALTY_CARD_URL } from "./account/account-pages";
import { RESORT_OFFERS } from "./offers/resort-offers";
import { LimitedOfferRail, OfferRail, revealTile } from "./offers/offer-cards";
import { useOfferAvailability } from "./offers/offer-availability";
import { OTHER_OFFERS } from "./booking/stay-pricing";
import { PROPERTIES } from "./stays/property-catalog";
import { selectionName } from "./stays/stays";
import { dateLabel as label } from "./format";
import type { DateField } from "./booking/booking-navigation";
import reference from "./stays/guide-reference.json";
import { servicePhotos, staySlide } from "./services/booking-addons";
import { chalet } from "./stays/chalet-data";

function ResortIntro() {
  const sections = [
    {
      title: "مميزات بعض الأكواخ",
      detail:
        "تختلف المزايا من كوخ لآخر. تتوفر خيارات مثل بانيو داخلي بغرفة النوم، أو بانيو خارجي بخصوصية كاملة، أو جاكوزي داخلي بغرفة النوم أو في المسبح. وتتميز بعض الأكواخ بصالات داخلية أو مساحات جلوس واسعة.",
    },
    {
      title: "المطعم",
      detail:
        "يقدّم مطعم المنتجع أطباقًا ووجبات متنوعة، ويمكنكم طلب بوكسات الشواء وأدواته لتجهيز جلسة شواء في كوخكم.",
    },
    {
      title: "باقات الضيافة",
      detail:
        "يمكنكم الاختيار بين الضيافة السعودية، وضيافة الاسترخاء، والضيافة العائلية. وتتوفر القهوة السعودية والشاي في بعض الباقات.",
    },
    {
      title: "الجلسات الخارجية وطاولات الطعام",
      detail:
        "يمكنكم طلب تجهيز جلسات أرضية خارجية في المساحة الخاصة بالكوخ، أو تجهيز طاولات طعام لمناسباتكم بسعة تصل إلى 32 شخصًا.",
    },
    {
      title: "تنسيقات المناسبات",
      detail:
        "نوفر تنسيقات لأعياد الميلاد والمناسبات الخاصة داخل الكوخ، بالورد والبالونات والشموع حسب اختياركم، مع إمكانية طلب كيك للمناسبة.",
    },
    {
      title: "الترفيه",
      detail:
        "تتوفر جلسة سينما خاصة في الكوخ، وطاولات ألعاب، وألعاب جماعية مثل الجاكارو، بالإضافة إلى ألعاب للمسبح.",
    },
    {
      title: "مستلزمات الإقامة",
      detail: "يمكنكم طلب أرواب الاستحمام ومستلزمات الاستحمام وحافظات الثلج خلال إقامتكم.",
    },
  ];
  return (
    <DestinationIntro
      label="المنتجع"
      title="منتجع يوم العائلة"
      icon={TreePalm}
      image={reference.destinations.resort}
      imageAlt="البيت البانورامي في المنتجع"
    >
      <div>
        <p>
          <strong>لكل كوخ مسبح وجلسة خارجية خاصة</strong>
        </p>
        <p>
          يضم منتجع يوم العائلة في خليج سلمان 12 كوخًا للأزواج والعائلات، بسعة تصل إلى 20 ضيفًا حسب الكوخ. وفي
          المنتجع حديقة مشتركة فيها ألعاب أطفال وشاشة عرض للأطفال.
        </p>
      </div>
      {sections.map(({ title, detail }) => (
        <section key={title}>
          <h3>{title}</h3>
          <p>{detail}</p>
        </section>
      ))}
    </DestinationIntro>
  );
}

function StayIntro() {
  return (
    <DestinationIntro
      label="الاستراحة"
      title="استراحة يوم العائلة"
      icon={Building2}
      image={reference.destinations.stay}
      imageAlt="استراحة يوم العائلة"
    >
      <p>
        استراحة خاصة للتجمعات العائلية الكبيرة، تضم قسمين مستقلين في الدور الأرضي والدور العلوي. لكل قسم مجلس
        واسع، وركن مطبخ، ومسبح خاص، وجلسة خارجية. للاستفسار عن حجز القسمين معًا، تواصلوا معنا.
      </p>
      <section>
        <h3>مميزات القسمين</h3>
        <ul>
          <li>
            <strong>{selectionName("20")}</strong> — مسبح للكبار ومسبح مستقل للأطفال.
          </li>
          <li>
            <strong>{selectionName("21")}</strong> — مسبح للكبار وملعب كرة طائرة، مع إمكانية طلب الزحليقة
            الهوائية الكبيرة برسوم إضافية.
          </li>
        </ul>
      </section>
    </DestinationIntro>
  );
}

function ChaletIntro() {
  return (
    <DestinationIntro
      label="الشاليه"
      title="شاليه يوم العائلة"
      location="حي المروج"
      icon={Home}
      image={chalet.images[0]}
      imageAlt="مسبح الأطفال في شاليه يوم العائلة"
    >
      <p>شاليه عائلي خاص من دورين، يضم غرفتي نوم وغرفة ألعاب للأطفال ومسبحًا للأطفال بزحليقة مزدوجة.</p>
      <section>
        <h3>مميزات الشاليه</h3>
        <ul>
          <li>
            <strong>الدور الأرضي</strong> — غرفة نوم، وصالة مطلّة على المسبح، ومطبخ وطاولة طعام.
          </li>
          <li>
            <strong>الدور العلوي</strong> — غرفة النوم الرئيسية بحمام خاص.
          </li>
          <li>
            <strong>المجلس المستقل</strong> — له مدخل وحمام خاصان.
          </li>
        </ul>
      </section>
    </DestinationIntro>
  );
}

function DestinationIntro({
  label,
  title,
  location = "خليج سلمان",
  icon: Icon,
  image,
  imageAlt,
  children,
}: {
  label: string;
  title: string;
  location?: string;
  icon: typeof TreePalm;
  image: string;
  imageAlt: string;
  children: ReactNode;
}) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <button type="button" className="destination-intro-item" aria-label={"نبذة عن " + title}>
          <Icon size={23} />
          <span>
            <strong className="destination-intro-name">
              {label}
              <ChevronLeft size={14} strokeWidth={2.5} aria-hidden="true" />
            </strong>
            <small>{location}</small>
          </span>
        </button>
      </SheetTrigger>
      <SheetContent side="bottom" className="date-sheet" showCloseButton={false} dir="rtl">
        <div className="sheet-handle" />
        <SheetTitle>{title}</SheetTitle>
        <SheetDescription>جدة · {location}</SheetDescription>
        <div className="sheet-scroll destination-description">
          <img src={image} alt={imageAlt} />
          {children}
        </div>
        <SheetClose asChild>
          <button type="button" className="primary">
            رجوع
          </button>
        </SheetClose>
      </SheetContent>
    </Sheet>
  );
}

const HOME_OFFERS = [
  ...RESORT_OFFERS.map((offer) => ({
    ...offer,
    label: "المنتجع",
  })),
  ...OTHER_OFFERS.filter((offer) => offer.id === "stay-midweek" || offer.id === "chalet-midweek").map(
    (offer) => ({
      ...offer,
      label: offer.venue === "stay" ? "الاستراحة" : "الشاليه",
    }),
  ),
];

export function HomeContact() {
  const phone = reference.phones.resort;
  const linkClass = "home-contact-link";
  return (
    <section className="home-discover-section home-contact" aria-labelledby="home-contact-title">
      <div className="section-heading">
        <h2 id="home-contact-title">تواصل معنا</h2>
      </div>
      <div className="home-contact-links">
        <a
          className={linkClass}
          href={`https://wa.me/${phone.replace(/\D/g, "")}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="واتساب"
        >
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <path d="M20.8 11.8a8.8 8.8 0 0 1-13 7.8l-4.5 1.2 1.2-4.3a8.8 8.8 0 1 1 16.3-4.7Z" />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M8 7.5c-.9.3-1 1.2-.7 2.2 1 3.1 3.4 5.6 6.5 6.5.9.3 2 .1 2.4-.8l.4-1.1-2.6-1.4-.9 1.1c-1.7-.8-2.6-1.7-3.4-3.4l1-1-1.4-2.5Z"
            />
          </svg>
        </a>
        <a className={linkClass} href={`tel:${phone}`} aria-label="اتصال">
          <Phone size={22} aria-hidden="true" />
        </a>
        <a
          className={linkClass}
          href="https://instagram.com/FAMILYDAYRESORT"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="إنستغرام"
        >
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="2.6" />
            <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2.5" />
            <circle cx="17.5" cy="6.8" r="1.3" fill="currentColor" />
          </svg>
        </a>
        <a
          className={linkClass}
          href="https://www.snapchat.com/add/familyday.ksa"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="سناب شات"
        >
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
            <path
              d="M12 2.4c-3 0-5 2.2-5 5.3v2.2c-.5.5-1.5.3-2.1.4-.9.1-.9 1-.1 1.4 1 .6 1.7 1 1.7 1.7-.3 1.5-1.7 2.5-3.3 3.2-.7.4-.6 1.1.2 1.3l2.1.4.6 1.2c1.1-.2 2.1-.1 3 .5.9.6 1.8 1.2 2.9 1.2s2-.6 2.9-1.2c.9-.6 1.9-.7 3-.5l.6-1.2 2.1-.4c.8-.2.9-.9.2-1.3-1.6-.7-3-1.7-3.3-3.2 0-.7.7-1.1 1.7-1.7.8-.4.8-1.3-.1-1.4-.6-.1-1.6.1-2.1-.4V7.7c0-3.1-2-5.3-5-5.3Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
          </svg>
        </a>
      </div>
    </section>
  );
}

const HOME_EXPERIENCES = [
  {
    title: "تنسيقات المناسبات",
    venue: "resort",
    section: "تنسيقات المناسبات",
    photo: "/assets/imgs/coordination/vip/01-yellow-bed-v2.webp",
    photoPosition: "center top",
    subtitle: "المنتجع",
  },
  {
    title: "الجلسات الخارجية",
    venue: "resort",
    section: "الجلسات الخارجية",
    photo: "/assets/imgs/services/jalsat_3.webp",
    subtitle: "المنتجع",
  },
  {
    title: "السينما الخاصة",
    venue: "resort",
    section: "جلسة السينما",
    photo: servicePhotos.cinema.src,
    subtitle: "المنتجع",
  },
  {
    title: "طاولات الطعام",
    venue: "resort",
    section: "تجهيز طاولة الطعام",
    photo: servicePhotos.dining.src,
    subtitle: "المنتجع",
  },
  {
    title: staySlide.title,
    venue: "stay",
    section: staySlide.title,
    photo: servicePhotos.slide.src,
    subtitle: "الاستراحة",
  },
];

const HOME_BRANCHES = [...PROPERTIES].sort(
  (a, b) => Number(Boolean(a.disabled)) - Number(Boolean(b.disabled)),
);
const DESTINATION_ICONS: Record<string, typeof TreePalm> = {
  resort: TreePalm,
  "resort-obhur": Waves,
  stay: Building2,
  chalet: Home,
};

export function HomeHeader({
  onNotice,
  onHome,
  children,
}: {
  onNotice: () => void;
  onHome: () => void;
  children: ReactNode;
}) {
  return (
    <>
      <div className="home-brand-row">
        <button className="home-logo" aria-label="يوم العائلة" onClick={onHome}>
          <span>
            <img src={reference.logo} alt="شعار يوم العائلة" />
          </span>
        </button>
        {children}
        <button className="home-bell" aria-label="الإشعارات" onClick={onNotice}>
          <Bell size={22} />
        </button>
      </div>
      <h1 className="home-branches-heading">خصوصية تليق بكم… وراحة تستحقونها</h1>
      <div className="home-destination-tabs home-destination-intro" aria-label="فروع يوم العائلة">
        {HOME_BRANCHES.map((place) => {
          if (place.id === "resort") return <ResortIntro key={place.id} />;
          if (place.id === "stay") return <StayIntro key={place.id} />;
          if (place.id === "chalet") return <ChaletIntro key={place.id} />;
          const Icon = DESTINATION_ICONS[place.id] ?? Home;
          return (
            <div
              key={place.id}
              className={
                place.disabled ? "destination-intro-item branch-intro-pending" : "destination-intro-item"
              }
            >
              <Icon size={23} />
              <span>
                {place.shortName}
                <small>{place.disabled ? "قريبًا" : place.branch.replace(/^حي\s+/, "")}</small>
              </span>
            </div>
          );
        })}
      </div>
    </>
  );
}

// Native lazy loading can fetch the entire photo strip several screens in advance.
function useExperiencePhotos() {
  const list = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const rail = list.current;
    if (!rail) return;
    const reveal = () => setVisible(true);
    if (typeof IntersectionObserver === "undefined") {
      reveal();
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          reveal();
          observer.disconnect();
        }
      },
      { rootMargin: "32px 0px" },
    );
    observer.observe(rail);
    return () => observer.disconnect();
  }, []);

  return { list, visible };
}

export function HomeContent({
  from,
  to,
  onDates,
  onClear,
  onSearch,
  onBrowse,
  onOffer,
  openDirectory,
}: {
  from: string;
  to: string;
  onDates: (field: DateField) => void;
  onClear: () => void;
  onSearch: () => void;
  onBrowse: () => void;
  onOffer: (id: string) => void;
  openDirectory: (screen: "offers" | "services", id?: string) => void;
}) {
  const { offers } = useOfferAvailability();
  const { list, visible } = useExperiencePhotos();
  const hasDates = !!from && !!to;
  return (
    <>
      <section className="booking-controls home-search-card" aria-label="تحديد موعد الإقامة">
        <div className="section-heading">
          <h2>حدد موعد إقامتك</h2>
          {hasDates && (
            <button className="text-button" onClick={onClear}>
              مسح التواريخ
            </button>
          )}
        </div>
        <div className="date-fields">
          <button onClick={() => onDates("arrival")} aria-label="اختيار تاريخ الوصول">
            <CalendarDays size={21} />
            <span>
              <small>الوصول</small>
              <strong>{label(from)}</strong>
            </span>
          </button>
          <button onClick={() => onDates("departure")} aria-label="اختيار تاريخ المغادرة">
            <CalendarDays size={21} />
            <span>
              <small>المغادرة</small>
              <strong>{label(to)}</strong>
            </span>
          </button>
        </div>
        <button className="primary home-search-button" type="button" onClick={onSearch}>
          <Search size={20} />
          ابحث عن أماكن متاحة
        </button>
        <button type="button" className="secondary home-browse-all" onClick={onBrowse}>
          استعرض جميع أماكن الإقامة <ChevronLeft size={18} />
        </button>
      </section>
      <div className="home-discover">
        <LimitedOfferRail offers={offers} onDetails={onOffer} />
        <OfferRail
          className="featured-offers-list"
          title="عروض مميزة لك"
          onShowAll={() => openDirectory("offers")}
        >
          {HOME_OFFERS.map((offer) => (
            <button
              key={offer.id}
              type="button"
              className="home-offer-tile"
              onClick={() => onOffer(offer.id)}
            >
              <img src={offer.image} alt="" loading="lazy" />
              <span>
                <small>
                  {offer.label} · {offer.daysLabel}
                </small>
                <strong>{offer.title}</strong>
                <b>خصم {offer.discount}٪</b>
              </span>
            </button>
          ))}
        </OfferRail>
        <section className="home-discover-section">
          <div className="section-heading">
            <h2>تجارب يوم العائلة</h2>
            <button type="button" className="text-button" onClick={() => openDirectory("services", "resort")}>
              عرض الكل <ChevronLeft size={16} />
            </button>
          </div>
          <div ref={list} className="home-experience-list" onFocusCapture={revealTile}>
            {HOME_EXPERIENCES.map(({ title, venue, section, photo, photoPosition, subtitle }) => (
              <button
                className="home-experience-card"
                key={title}
                type="button"
                onClick={() => openDirectory("services", venue + "~" + encodeURIComponent(section))}
              >
                {visible && (
                  <img src={photo} alt="" loading="lazy" style={{ objectPosition: photoPosition }} />
                )}
                <span>
                  <strong>{title}</strong>
                  {subtitle && <small>{subtitle}</small>}
                </span>
              </button>
            ))}
          </div>
        </section>
        <section className="home-discover-section home-loyalty">
          <div className="section-heading">
            <h2>بطاقة الولاء</h2>
          </div>
          <a className="home-loyalty-card" href={LOYALTY_CARD_URL} target="_blank" rel="noopener noreferrer">
            <span className="home-loyalty-copy">
              <small>احصل على بطاقة الولاء</small>
              <strong>واكسب ليلة مجانية</strong>
              <span>
                اختم 3 حجوزات والرابع مجانًا <ChevronLeft size={15} aria-hidden="true" />
              </span>
            </span>
            <span className="home-loyalty-art" aria-hidden="true">
              <span className="home-loyalty-art-name" dir="ltr">
                FAMILY DAY
              </span>
              <span className="home-loyalty-art-stamps">
                <i>1</i>
                <i>2</i>
                <i>3</i>
                <i>
                  <Gift size={13} />
                </i>
              </span>
            </span>
          </a>
        </section>
        <HomeContact />
      </div>
    </>
  );
}
