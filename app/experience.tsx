"use client";

import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Bell, Search, TreePalm, Share2, Phone, Home, Building2, Tag, CalendarDays, UserRound, Heart, ChevronRight, ChevronLeft, X, Check, UsersRound, BedDouble, Waves, Armchair, Bath, Volleyball, MapPin, Info, CircleHelp, Gift, ImageIcon, Clock3, ShieldCheck, ConciergeBell } from "lucide-react";
import { Sheet, SheetContent, SheetTitle, SheetDescription, SheetClose, SheetTrigger } from "@/components/ui/sheet";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { arSA } from "date-fns/locale";
import type { DateRange } from "react-day-picker";
import { DRAFT_KEY, readBookingDraft } from "./booking-draft";
import cabinData from "./cabins.json";
import { chalet } from "./chalet-data";
import CabinDetails from "./cabin-details";
import { AccountMenu, AccountInfo, BookingExample, LoginMethods, accountInfoTitles, LOYALTY_CARD_URL, type AccountSession } from "./account-pages";
import { CabinMap, CabinComparison, StayComparison, ChaletMap } from "./guide-exploration";
import reference from "./guide-reference.json";
import { OTHER_OFFERS, otherOffersFor, sectionAvailability } from "./stay-pricing";
import ResortAddons from "./resort-addons";
import VenueLocations, { VenueMapLink } from "./venue-locations";
import "./visitor-guide.css";
import ResortDates from "./resort-dates";
import ResortBookingSteps from "./resort-booking-steps";
import { isBookingStep, readRoute, routeHash, type DateField, type DateReturn, type ResortStep, type Route, type Screen } from "./booking-navigation";
import OffersShowcase from "./offers-showcase";
import { getResortOffer, matchingResortOffers, RESORT_OFFERS, type ResortOfferId } from "./resort-offers";
import { getResortPrice, nightCountLabel, calendarNightlyPrice } from "./resort-pricing";
import { cardHighlights } from "./card-highlights";
import { differenceInCalendarDays } from "date-fns";
import { AccommodationCardPrice, ResortPriceSummary, ResortPriceAction, selectCardOffer } from "./resort-price";
import { PROPERTIES, getProperty } from "./property-catalog";
import { getAllowedAddons } from "./booking-addons";
import { addonLinePrice, addonQuantity, changeAddon, EMPTY_ADDONS, includedUnits, type AddonSelection } from "./addon-selection";
import { loadAvailability, loadCabinCalendar, type CabinCalendarResult, type AvailabilityResult, getStayAvailability, summarizeAvailability } from "./availability";

const ServiceDirectory = lazy(() => import("./service-directory"));

function ResortIntro() {
 const sections = [
  { title: "مميزات بعض الأكواخ", detail: "تختلف المزايا من كوخ لآخر. تتوفر خيارات مثل بانيو داخلي بغرفة النوم، أو بانيو خارجي بخصوصية كاملة، أو جاكوزي داخلي بغرفة النوم أو في المسبح. وتتميز بعض الأكواخ بصالات داخلية أو مساحات جلوس واسعة." },
  { title: "المطعم", detail: "يقدّم مطعم المنتجع أطباقًا ووجبات متنوعة، ويمكنكم طلب بوكسات الشواء وأدواته لتجهيز جلسة شواء في كوخكم." },
  { title: "باقات الضيافة", detail: "يمكنكم الاختيار بين الضيافة السعودية، وضيافة الاسترخاء، والضيافة العائلية. وتتوفر القهوة السعودية والشاي في بعض الباقات." },
  { title: "الجلسات الخارجية وطاولات الطعام", detail: "يمكنكم طلب تجهيز جلسات أرضية خارجية في المساحة الخاصة بالكوخ، أو تجهيز طاولات طعام لمناسباتكم بسعة تصل إلى 32 شخصًا." },
  { title: "تنسيقات المناسبات", detail: "نوفر تنسيقات لأعياد الميلاد والمناسبات الخاصة داخل الكوخ، بالورد والبالونات والشموع حسب اختياركم، مع إمكانية طلب كيك للمناسبة." },
  { title: "الترفيه", detail: "تتوفر جلسة سينما خاصة في الكوخ، وطاولات ألعاب، وألعاب جماعية مثل الجاكارو، بالإضافة إلى ألعاب للمسبح." },
  { title: "مستلزمات الإقامة", detail: "يمكنكم طلب أرواب الاستحمام ومستلزمات الاستحمام وحافظات الثلج خلال إقامتكم." },
 ];
 return <DestinationIntro label="المنتجع" title="منتجع يوم العائلة" icon={TreePalm}
  image={reference.destinations.resort} imageAlt="البيت البانورامي في المنتجع">
  <div>
   <p><strong>لكل كوخ مسبح وجلسة خارجية خاصة</strong></p>
   <p>يضم منتجع يوم العائلة في خليج سلمان 12 كوخًا للأزواج والعائلات، بسعة تصل إلى 20 ضيفًا حسب الكوخ. وفي المنتجع حديقة مشتركة فيها ألعاب أطفال وشاشة عرض للأطفال.</p>
  </div>
  {sections.map(({title, detail}) => <section key={title}>
   <h3 style={{color:"var(--primary)", fontWeight:700, marginBottom:4}}>{title}</h3>
   <p>{detail}</p>
  </section>)}
 </DestinationIntro>;
}

function StayIntro() {
 return <DestinationIntro label="الاستراحة" title="استراحة يوم العائلة" icon={Building2}
  image={reference.destinations.stay} imageAlt="استراحة يوم العائلة">
  <p>استراحة خاصة للتجمعات العائلية الكبيرة، تضم قسمين مستقلين في الدور الأرضي والدور العلوي. لكل قسم مجلس واسع، وركن مطبخ، ومسبح خاص، وجلسة خارجية. ويمكنكم حجز القسمين معًا.</p>
  <section>
   <h3 style={{color:"var(--primary)", fontWeight:700, marginBottom:4}}>مميزات القسمين</h3>
   <ul style={{display:"grid", gap:8}}>
    <li><strong>القسم الأول (الدور الأرضي)</strong> — مسبح للكبار ومسبح مستقل للأطفال.</li>
    <li><strong>القسم الثاني (الدور العلوي)</strong> — مسبح للكبار وملعب كرة طائرة، مع إمكانية طلب الزحليقة الهوائية الكبيرة.</li>
   </ul>
  </section>
 </DestinationIntro>;
}

function ChaletIntro() {
 return <DestinationIntro label="الشاليه" title="شاليه يوم العائلة" location="حي المروج" icon={Home}
  image={chalet.images[0]} imageAlt="مسبح الأطفال في شاليه يوم العائلة">
  <p>شاليه عائلي خاص من دورين، يضم غرفتي نوم وغرفة ألعاب للأطفال ومسبحًا للأطفال بزحليقة مزدوجة.</p>
  <section>
   <h3 style={{color:"var(--primary)", fontWeight:700, marginBottom:4}}>مميزات الشاليه</h3>
   <ul style={{display:"grid", gap:8}}>
    <li><strong>الدور الأرضي</strong> — غرفة نوم، وصالة مطلّة على المسبح، ومطبخ وطاولة طعام.</li>
    <li><strong>الدور الأول</strong> — غرفة النوم الرئيسية بحمام خاص.</li>
    <li><strong>المجلس المستقل</strong> — له مدخل وحمام خاصان.</li>
   </ul>
  </section>
 </DestinationIntro>;
}

function DestinationIntro({ label, title, location = "خليج سلمان", icon: Icon, image, imageAlt, children }: {
 label: string;
 title: string;
 location?: string;
 icon: typeof TreePalm;
 image: string;
 imageAlt: string;
 children: ReactNode;
}) {
 return <Sheet>
  <SheetTrigger asChild><button type="button" className="destination-intro-item" aria-label={"نبذة عن " + title}><Icon size={23}/><span>{label}<small>{location}</small></span></button></SheetTrigger>
  <SheetContent side="bottom" className="date-sheet" showCloseButton={false} dir="rtl">
   <div className="sheet-handle"/>
   <SheetTitle>{title}</SheetTitle>
   <SheetDescription>جدة · {location}</SheetDescription>
   <div className="sheet-scroll" style={{display:"grid", gap:16, textAlign:"right"}}>
    <img src={image} alt={imageAlt} style={{width:"100%", aspectRatio:"16/9", objectFit:"cover", borderRadius:14}} />
    {children}
   </div>
   <SheetClose asChild><button type="button" className="primary">رجوع</button></SheetClose>
  </SheetContent>
 </Sheet>;
}


const HOME_OFFERS = [
 ...RESORT_OFFERS.map(offer => ({
  ...offer, label: "المنتجع",
  image: offer.image ?? (offer.shortStay ? cabinData.find(c => c.id === 1)!.images[0] : reference.destinations.resort),
 })),
 ...OTHER_OFFERS.filter(offer => offer.id === "stay-midweek" || offer.id === "chalet-midweek").map(offer => ({
  ...offer, label: offer.venue === "stay" ? "الاستراحة" : "الشاليه",
 })),
];


function HomeContact() {
 const phone = reference.phones.resort;
 const linkClass = "grid min-h-14 place-items-center rounded-xl border border-border bg-white text-primary focus-visible:outline-2 focus-visible:outline-offset-2";
 return <section className="home-discover-section" aria-labelledby="home-contact-title">
  <div className="section-heading"><h2 id="home-contact-title">تواصل معنا</h2></div>
  <div className="grid grid-cols-4 gap-2">
   <a className={linkClass} href={`https://wa.me/${phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" aria-label="واتساب"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M20.8 11.8a8.8 8.8 0 0 1-13 7.8l-4.5 1.2 1.2-4.3a8.8 8.8 0 1 1 16.3-4.7Z"/><path strokeLinecap="round" strokeLinejoin="round" d="M8 7.5c-.9.3-1 1.2-.7 2.2 1 3.1 3.4 5.6 6.5 6.5.9.3 2 .1 2.4-.8l.4-1.1-2.6-1.4-.9 1.1c-1.7-.8-2.6-1.7-3.4-3.4l1-1-1.4-2.5Z"/></svg></a>
   <a className={linkClass} href={`tel:${phone}`} aria-label="اتصال"><Phone size={22} aria-hidden="true"/></a>
   <a className={linkClass} href="https://instagram.com/FAMILYDAYRESORT" target="_blank" rel="noopener noreferrer" aria-label="إنستغرام"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" stroke="currentColor" strokeWidth="2.6"/><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2.5"/><circle cx="17.5" cy="6.8" r="1.3" fill="currentColor"/></svg></a>
   <a className={linkClass} href="https://www.snapchat.com/add/familyday.ksa" target="_blank" rel="noopener noreferrer" aria-label="سناب شات"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 2.4c-3 0-5 2.2-5 5.3v2.2c-.5.5-1.5.3-2.1.4-.9.1-.9 1-.1 1.4 1 .6 1.7 1 1.7 1.7-.3 1.5-1.7 2.5-3.3 3.2-.7.4-.6 1.1.2 1.3l2.1.4.6 1.2c1.1-.2 2.1-.1 3 .5.9.6 1.8 1.2 2.9 1.2s2-.6 2.9-1.2c.9-.6 1.9-.7 3-.5l.6-1.2 2.1-.4c.8-.2.9-.9.2-1.3-1.6-.7-3-1.7-3.3-3.2 0-.7.7-1.1 1.7-1.7.8-.4.8-1.3-.1-1.4-.6-.1-1.6.1-2.1-.4V7.7c0-3.1-2-5.3-5-5.3Z" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/></svg></a>
  </div>
 </section>;
}

const HOME_EXPERIENCES = [
 { title: "تنسيقات المناسبات", venue: "resort", section: "التنسيقات", photo: "/assets/imgs/coordination/vip/01-yellow-bed-v2.webp", photoPosition: "center top", subtitle: "المنتجع" },
 { title: "الجلسات الخارجية", venue: "resort", section: "الجلسات الخارجية", photo: "/assets/jalsat_3.webp", subtitle: "المنتجع" },
 { title: "السينما الخاصة", venue: "resort", section: "جلسة السينما", photo: "/assets/imgs/coordination/complete/13-lighting-v4.webp", subtitle: "المنتجع" },
 { title: "طاولات الطعام", venue: "resort", section: "تجهيز طاولة الطعام", photo: "/assets/imgs/tawilat_1.webp", subtitle: "المنتجع" },
 { title: "الزحليقة الهوائية الكبيرة", venue: "stay", section: "الزحليقة الهوائية الكبيرة", photo: "/assets/stay-slide.webp", subtitle: "الاستراحة" },
];


type Cabin = typeof cabinData[number];
const HOME_BRANCHES = [...PROPERTIES].sort((a, b) => Number(Boolean(a.disabled)) - Number(Boolean(b.disabled)));
const DESTINATION_ICONS: Record<string, typeof TreePalm> = {resort:TreePalm,"resort-obhur":Waves,stay:Building2,chalet:Home};
const NAV = [{ id: "home", label: "الرئيسية", icon: Home }, { id: "locations", label: "مواقعنا", icon: MapPin }, { id: "offers", label: "العروض", icon: Tag }, { id: "services", label: "الخدمات", icon: ConciergeBell }, { id: "account", label: "حسابي", icon: UserRound }] as const;
// Owner-approved temporary destination imagery for visual review only.

const ROOMS = [{ id: "all", label: "الكل" }, { id: "one", label: "غرفة" }, { id: "two", label: "غرفتان" }];
const SECTIONS = [{ id: "first", label: "القسم الأول" }, { id: "second", label: "القسم الثاني" }];
const n = (v: number) => new Intl.NumberFormat("ar-SA-u-nu-latn").format(v);
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const parse = (s: string) => new Date(`${s}T12:00:00`);
const label = (s: string) => s ? parse(s).toLocaleDateString("ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "short" }) : "اختر التاريخ";
const cabinCount = (count: number) => {
 if (count === 1) return "كوخ واحد";
 if (count === 2) return "كوخان";
 return n(count) + (count <= 10 ? " أكواخ" : " كوخا");
};
const capacity = (v: number) => v === 2 ? "حتى ضيفين" : `حتى ${n(v)} ${v <= 10 ? "ضيوف" : "ضيف"}`;
const todayInJeddah = () => parse(new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()));
const selectionUnits = (key: string) => key === "chalet" ? [chalet] : cabinData.filter(c => String(c.id) === key);
const selectionProperty = (key: string) => key === "chalet" ? "chalet" : selectionUnits(key)[0]?.property ?? "resort";
const selectionName = (key: string) => key === "chalet" ? "الشاليه" : selectionUnits(key)[0]?.name ?? "بيت الدوم";
const validSelection = (key: string) => key === "chalet" || cabinData.some(c => String(c.id) === key);
const emptyAvailability: AvailabilityResult = { connection: "not_configured", stays: [] };

export default function Experience() {
 const [route, setRoute] = useState<Route>({ screen: "home", id: "resort" });
 const [property, setProperty] = useState("resort");
 const directoryReturn = useRef<Route | null>(null);
 const resultReturn = useRef<{id:string;scroll:number}|null>(null);
 const editingCabin = useRef(false);
 const [selectedKey, setSelectedKey] = useState("1");
 const selectedKeyRef = useRef("1");
 const [roomFilter, setRoomFilter] = useState("all");
 const [priceSort,setPriceSort] = useState<"recommended"|"asc"|"desc">("recommended");
 const [sectionFilter, setSectionFilter] = useState("all");
 const [from, setFrom] = useState("");
 const [to, setTo] = useState("");
 const [offerCabinId,setOfferCabinId] = useState<string | null>(null);
 const [resortOfferId,setResortOfferId] = useState<ResortOfferId | null>(null);
 const [resortExtensionHours,setResortExtensionHours] = useState(0);
 const [favorites, setFavorites] = useState<string[]>([]);
 const [recent, setRecent] = useState<string[]>([]);
 const [ready, setReady] = useState(false);
 const [extras, setExtras] = useState<AddonSelection>(EMPTY_ADDONS);
 const { ids: addons, quantities: addonQuantities } = extras;
 const [gallery, setGallery] = useState(0);
 const [searchDatesOpen, setSearchDatesOpen] = useState(false);
 const [browseOffer,setBrowseOffer] = useState<ResortOfferId|null>(null);
 const [pendingOffer,setPendingOffer] = useState<ResortOfferId|null>(null);
 const [browseExtension,setBrowseExtension] = useState(0);
 const [shareFeedback,setShareFeedback] = useState(false);
 const [sheet, setSheet] = useState<"dates" | "availability" | null>(null);
 const [draftRange, setDraftRange] = useState<DateRange>();
 const [month, setMonth] = useState(new Date());
 const [dateNext, setDateNext] = useState<Route | null>(null);
 const [calendarProperty, setCalendarProperty] = useState("all");
 const [dialog, setDialog] = useState<"policy" | "notifications" | null>(null);
 const [loginOpen,setLoginOpen]=useState(false);
 const [otherCalendar,setOtherCalendar]=useState<{key:string; result:CabinCalendarResult}|null>(null);
 const [accountSession,setAccountSession]=useState<AccountSession>({name:"",phone:"",email:"",gender:"",signedIn:false});
 const [bookingTab,setBookingTab] = useState<"upcoming"|"past"|"cancelled">("upcoming");
 const [inventory, setInventory] = useState<{ key: string; result: AvailabilityResult } | null>(null);
 const touch = useRef<number | null>(null);
 const current = getProperty(property)!;
 const units = selectionUnits(selectedKey);
 const selected = units[0];
 const selectedPlace = getProperty(selectionProperty(selectedKey))!;
 const selectedName = selectionName(selectedKey);
 const hasDates = !!from && !!to && to > from;
 const bookingInProgress = route.screen === "dates" || route.screen === "addons" || route.screen === "review";

 const specificCalendar = sheet==="dates" && isBookingStep(route.screen) && selectedPlace.id!=="resort" ? selectedKey : undefined;
 const otherMonth = iso(new Date(month.getFullYear(),month.getMonth(),1));
 const otherCalendarKey = `${specificCalendar ?? ""}:${otherMonth}`;
 useEffect(()=>{
  if(!specificCalendar) return;
  const controller=new AbortController();
  loadCabinCalendar({cabinId:specificCalendar,month:otherMonth},controller.signal).then(result=>{if(!controller.signal.aborted)setOtherCalendar({key:otherCalendarKey,result});}).catch(()=>{if(!controller.signal.aborted)setOtherCalendar(null);});
  return ()=>controller.abort();
 },[specificCalendar,otherMonth,otherCalendarKey]);
 const images = units.flatMap(c => c.images);
 const imageLabels = units.flatMap(c => c.imageLabels ?? c.images.map((_,i)=>"الصورة "+n(i+1)));
 const allowed = getAllowedAddons(selectedPlace.id, selectedKey);
 const hasAddonStep = allowed.length > 0;
 const selectedServices = allowed.filter(item => addons.includes(item.id));
 const activeAddons = selectedServices.map(item => item.id);
 const covered = includedUnits(selectedServices, addonQuantities);
 const extrasSubtotal = selectedServices.reduce((sum, item) => sum + (addonLinePrice(item, addonQuantities, covered) ?? 0), 0);
 const simplifiedResortBooking = selectedPlace.id === "resort";
 const selectedOffer = getResortOffer(offerCabinId === selectedKey ? resortOfferId : null,selectedKey);
 const priceContext = {cabinId:selectedKey,offerId:selectedOffer?.id,extensionHours:resortExtensionHours};
 const resortBasePrice = getResortPrice(from,to,[],{},priceContext);
 const resortTotalPrice = getResortPrice(from,to,selectedServices,addonQuantities,priceContext);
 const matchingOffers = matchingResortOffers(from,to,selectedKey);
 const reviewTotal = resortTotalPrice?.total ?? null;
 const reviewPartial = selectedServices.some(item=>item.price===undefined);
 const availabilityCabinId = isBookingStep(route.screen) && selectedOffer ? selectedKey : undefined;
 const browseShortStay = !isBookingStep(route.screen) && property === "resort" && browseOffer === "ten-hours";
 const availabilityDepartureTime = browseShortStay ? `${String(2+browseExtension).padStart(2,"0")}:00` : resortBasePrice?.offer?.shortStay && isBookingStep(route.screen) ? `${String(2+resortBasePrice.extensionHours).padStart(2,"0")}:00` : "12:00";
 const inventoryKey = [from, to, availabilityCabinId ?? "", availabilityDepartureTime].join("/");
 const availability = inventory?.key === inventoryKey ? inventory.result : emptyAvailability;
 const stayBlocked = hasDates && selectedPlace.id !== "resort" && sectionAvailability(selectedKey, availability) === "unavailable";
 const canSkipDate = hasDates && !resortBasePrice?.offerIssue && getStayAvailability(selectedKey, availability) !== "unavailable";
 const activeTab = (route.screen === "availability" || isBookingStep(route.screen)) ? "home" : ["favorites", "bookings", "account-info"].includes(route.screen) ? "account" : route.screen;
 const [serviceVenue, encodedServiceSection] = (route.screen === "services" ? route.id ?? property : property).split("~", 2);
 let serviceSection: string | null = null;
 if (encodedServiceSection) { try { serviceSection = decodeURIComponent(encodedServiceSection); } catch { /* Ignore malformed links. */ } }
 const title = ({ availability: hasDates ? "نتائج البحث" : "أماكن الإقامة", home: "يوم العائلة", cabin: selectedName, dates: "موعد الإقامة", addons: "إضافات الإقامة", review: "مراجعة الحجز", favorites: "المفضلة", offers: "العروض", bookings: "حجوزاتي", account: "حسابي", "account-info": accountInfoTitles[route.id??""]??"معلومات الحساب", services: "الخدمات", locations: "مواقعنا" })[route.screen];
 const syncLocation = useCallback(() => {
  const nextRoute = readRoute(window.location.hash, window.history.state?.familyDayField);
  const { screen, id } = nextRoute;
  if(screen!=="dates") setPendingOffer(null);
  if (screen === "home") {
   const place = id ? getProperty(id) : undefined;
   setProperty(place && !place.disabled ? place.id : "resort");
   setRoomFilter("all"); setSectionFilter("all");
  }
  if (isBookingStep(screen)) {
   if (id === "both") {
    window.history.replaceState(null,"",routeHash("availability","stay"));
    setProperty("stay"); setRoute({screen:"availability",id:"stay"}); window.scrollTo(0,0); return;
   }
   if (!id || !validSelection(id)) {
    window.history.replaceState(null, "", routeHash("home", "resort"));
    setProperty("resort"); setRoute({ screen: "home", id: "resort" }); return;
   }
   if (selectedKeyRef.current !== id) setExtras(EMPTY_ADDONS);
   selectedKeyRef.current = id;
   setSelectedKey(id); setProperty(selectionProperty(id)); setGallery(0);
  }
  setRoute(nextRoute);
  const saved=resultReturn.current;
  if(screen==="availability"&&saved&&saved.id===(id??"all")){resultReturn.current=null;requestAnimationFrame(()=>requestAnimationFrame(()=>window.scrollTo({top:saved.scroll,behavior:"instant"})));}
  else window.scrollTo({ top: 0, behavior: "instant" });
 }, []);
 const navigate = useCallback((screen: Screen, id?: string, options: { resume?: DateReturn; field?: DateField; replace?: boolean } = {}) => {
  const hash = routeHash(screen, id, options.resume);
  if (hash !== window.location.hash) {
   const history = window.history;
   if (options.replace) {
    history.replaceState({ ...history.state, familyDayField: options.field }, "", hash);
   } else {
    history.pushState({ familyDayPrevious: window.location.hash, familyDayField: options.field }, "", hash);
   }
  }
  syncLocation();
 }, [syncLocation]);

 // Use an existing booking entry when going back, including the browser's Back gesture.
 function returnTo(screen: Screen, id?: string) {
  if (window.history.state?.familyDayPrevious === routeHash(screen, id)) window.history.back();
  else navigate(screen, id, { replace: true });
 }

 useEffect(() => {
  try { const stored = JSON.parse(localStorage.getItem("familyday-favorites") ?? "[]"); if (Array.isArray(stored)) setFavorites(stored.filter(v => typeof v === "string" && validSelection(v))); localStorage.removeItem("familyday-experience-v1"); } catch { /* Device-local favorites are optional. */ }
  try {
   const draft=readBookingDraft(localStorage.getItem(DRAFT_KEY),iso(todayInJeddah()));
   if(draft){
    const { screen, id } = readRoute(location.hash);
    const differentCabin = isBookingStep(screen) && id && id !== draft.selectedKey;
    setFrom(draft.from);setTo(draft.to);
    if(!differentCabin && validSelection(draft.selectedKey)){selectedKeyRef.current=draft.selectedKey;setSelectedKey(draft.selectedKey);setExtras({ ids: draft.addons, quantities: draft.addonQuantities });setOfferCabinId(draft.offerCabinId);setResortOfferId(draft.resortOfferId);setResortExtensionHours(draft.resortExtensionHours);}
   }else localStorage.removeItem(DRAFT_KEY);
  }catch{/* Storage is optional. */}
  try { const history=JSON.parse(localStorage.getItem("familyday-recent")??"[]"); if(Array.isArray(history))setRecent(history.filter(v=>typeof v==="string"&&validSelection(v)).slice(0,6)); } catch { /* Optional local history */ }
  syncLocation();
  setReady(true);
  window.addEventListener("hashchange", syncLocation);
  return () => window.removeEventListener("hashchange", syncLocation);
 }, [syncLocation]);
 useEffect(() => {
  if (!ready) return;
  if ((route.screen === "dates" && selectedPlace.id !== "resort") || (route.screen === "addons" && !hasAddonStep)) {
   navigate("cabin", selectedKey, { replace: true });
  } else if (selectedPlace.id !== "resort" && (stayBlocked || !hasDates) && (route.screen === "addons" || route.screen === "review")) {
   navigate("cabin", selectedKey, { replace: true });
  } else if (selectedPlace.id === "resort" && !canSkipDate && (route.screen === "addons" || route.screen === "review")) {
   navigate("dates", selectedKey, { replace: true });
  }
 }, [ready, route.screen, selectedPlace.id, hasAddonStep, canSkipDate, hasDates, stayBlocked, selectedKey, navigate]);
 useEffect(()=>{if(ready && route.screen==="cabin" && route.id && validSelection(route.id)){const key=route.id;setRecent(prev=>[key,...prev.filter(id=>id!==key)].slice(0,6));}},[ready,route.screen,route.id]);
 useEffect(()=>{if(ready)try{localStorage.setItem("familyday-recent",JSON.stringify(recent));}catch{/* Optional local history */}},[ready,recent]);
 useEffect(() => { if (ready) try { localStorage.setItem("familyday-favorites", JSON.stringify(favorites)); } catch { /* Storage is optional. */ } }, [favorites, ready]);
 useEffect(()=>{
  if(!ready)return;
  try {if(selectedPlace.id!=="resort" || (!from && !to && activeAddons.length === 0 && !resortOfferId)){localStorage.removeItem(DRAFT_KEY);return;}
   localStorage.setItem(DRAFT_KEY,JSON.stringify({version:1,savedAt:Date.now(),selectedKey,from,to,addons:activeAddons,addonQuantities,offerCabinId,resortOfferId,resortExtensionHours}));
  }catch{/* Storage is optional. */}
 },[ready,selectedKey,selectedPlace.id,from,to,addons,addonQuantities,offerCabinId,resortOfferId,resortExtensionHours]);
 useEffect(() => { const controller = new AbortController(); if (hasDates) loadAvailability({ arrival: from, departure: to, ...(availabilityCabinId ? {cabinId:availabilityCabinId} : {}), arrivalTime:"16:00",departureTime:availabilityDepartureTime }, controller.signal).then(result => { if (!controller.signal.aborted) setInventory({key:inventoryKey,result}); }).catch(() => { if (!controller.signal.aborted) setInventory({key:inventoryKey,result:{ connection: "error", stays: [] }}); }); return () => controller.abort(); }, [from, to, hasDates, availabilityCabinId, availabilityDepartureTime, inventoryKey]);
 useEffect(() => {
  const ctx = (document as Document & { modelContext?: { registerTool: (tool: unknown, options?: unknown) => unknown } }).modelContext;
  if (!ctx?.registerTool) return;
  const life = new AbortController();
  try { Promise.resolve(ctx.registerTool({ name: "start_cabin_preview", title: "عرض تفاصيل كوخ", description: "Open accommodation specifications without creating a booking.", inputSchema: { type: "object", properties: { cabin_id: { type: "integer", enum: cabinData.map(c => c.id) } }, required: ["cabin_id"], additionalProperties: false }, annotations: { readOnlyHint: false }, execute: async (input: unknown) => { const key = String((input as { cabin_id: number }).cabin_id); if (!validSelection(key)) throw new Error("Unknown accommodation"); navigate("cabin", key); return { screen: "cabin", name: selectionName(key), booking_created: false }; } }, { signal: life.signal })).catch(() => {}); } catch { /* Optional browser capability. */ }
  return () => life.abort();
 }, [navigate]);

 function openSelection(key: string) {
  const preserve=editingCabin.current && selectionProperty(key)===selectedPlace.id;
  editingCabin.current=false;
  if(route.screen==="availability") resultReturn.current={id:route.id??"all",scroll:window.scrollY};
  else if(route.screen!=="cabin"&&route.screen!=="services") resultReturn.current=null;
  if(key!==selectedKey&&!preserve)setExtras(EMPTY_ADDONS);
  if(selectionProperty(key)==="resort"){
   const plan=selectCardOffer(key,from,to,getStayAvailability(key,availability)==="unavailable",browseOffer);
   setOfferCabinId(key);setResortOfferId(plan?.id??null);setResortExtensionHours(plan?.id===browseOffer?browseExtension:0);
  }
  selectedKeyRef.current=key;setSelectedKey(key);setProperty(selectionProperty(key));setGallery(0);navigate("cabin",key);
 }
 function chooseProperty(id: string) { if (getProperty(id)?.disabled) return; editingCabin.current=false; setBrowseOffer(null); setProperty(id); setRoomFilter("all"); setSectionFilter("all"); navigate(route.screen === "availability" ? "availability" : "home", id); }
 function toggleFavorite(key: string) { setFavorites(prev => prev.includes(key) ? prev.filter(x => x !== key) : [...prev, key]); }
 function openDates(next: Route | null = null, all = false, field?: DateField) {
  if(route.screen==="home" && next?.screen==="availability"){setBrowseOffer(null);setBrowseExtension(0);setRoomFilter("all");setSectionFilter("all");setPriceSort("recommended");}
  if (!all && isBookingStep(route.screen) && selectedPlace.id === "resort") {
   const resume = route.screen === "review" || next?.screen === "review" ? "review" : route.screen === "cabin" && !next ? "cabin" : undefined;
   navigate("dates", selectedKey, { resume, field });
   return;
  }
  if (!all && !next && route.screen === "home" && property === "resort" && browseOffer) {
   setSearchDatesOpen(true);
   return;
  }
  setDraftRange(hasDates ? { from: parse(from), to: parse(to) } : undefined);
  setMonth(hasDates ? parse(from) : todayInJeddah());
  setDateNext(next);
  setCalendarProperty(all && route.screen === "availability" ? route.id ?? "all" : "all");
  setSheet(all ? "availability" : "dates");
 }
 function browseAll() { setFrom("");setTo("");setBrowseOffer(null);setBrowseExtension(0);setRoomFilter("all");setSectionFilter("all");setPriceSort("recommended");navigate("availability","all"); }
 function startSearch() { setBrowseOffer(null);setBrowseExtension(0);setRoomFilter("all");setSectionFilter("all");setPriceSort("recommended");if(!hasDates){openDates({screen:"availability",id:"all"});return;}navigate("availability","all"); }
 function applyDates() { if (!draftRange?.from || !draftRange.to || draftRange.to <= draftRange.from) return; setFrom(iso(draftRange.from)); setTo(iso(draftRange.to)); setSheet(null); if (sheet === "availability") { setRoomFilter("all"); setSectionFilter("all"); navigate("availability", calendarProperty); } else if (dateNext) navigate(dateNext.screen, dateNext.id); setDateNext(null); }
 function cancelBooking() {
  // Clear only the unconfirmed selection, not favorites or any actual bookings.
  editingCabin.current=false;
  directoryReturn.current=null;
  setFrom(""); setTo(""); setExtras(EMPTY_ADDONS);
  setOfferCabinId(null); setResortOfferId(null); setResortExtensionHours(0);
  setBrowseOffer(null); setPendingOffer(null); setBrowseExtension(0);
  setInventory(null); setDraftRange(undefined); setDateNext(null); setSheet(null);
  setSearchDatesOpen(false); setGallery(0);
  try { localStorage.removeItem(DRAFT_KEY); } catch { /* Storage is optional. */ }
  navigate("home", selectedPlace.id, {replace:true});
 }
 function chooseStay() {
  if (selectedPlace.id !== "resort" && (!hasDates || stayBlocked)) {
   openDates({ screen: hasAddonStep ? "addons" : "review", id: selectedKey });
   return;
  }
  if (selectedPlace.id === "resort") {
   if (simplifiedResortBooking || !canSkipDate || !selectedOffer) {
    navigate("dates", selectedKey);
    return;
   }
   // A date chosen on Home is already complete. Keep it one Back gesture away.
   const previous = window.location.hash;
   if (previous === routeHash("cabin", selectedKey)) {
    window.history.pushState({ familyDayPrevious: previous }, "", routeHash("dates", selectedKey));
   }
  }
  navigate(hasAddonStep ? "addons" : "review", selectedKey);
 }
 function review() {
  if (hasDates && !stayBlocked && (selectedPlace.id !== "resort" || canSkipDate)) navigate("review", selectedKey);
  else openDates({ screen: "review", id: selectedKey });
 }
 function confirmCabinDates(arrival: string, departure: string, offer: ResortOfferId | null, extension: number) {
  setPendingOffer(null);
  setFrom(arrival); setTo(departure);
  setOfferCabinId(selectedKey); setResortOfferId(offer); setResortExtensionHours(extension);
  if (route.resume) returnTo(route.resume, selectedKey);
  else navigate("addons", selectedKey);
 }
 function selectResortStep(step: ResortStep) {
  if (step === "dates") navigate("dates", selectedKey, { resume: route.screen === "review" ? "review" : undefined });
  else if (route.screen === "cabin" && step === "addons") chooseStay();
  else navigate(step, selectedKey);
 }
 function toggleAddon(id: string) {
  const item = allowed.find(addon => addon.id === id);
  if (item) setExtras(previous => changeAddon(previous, item, previous.ids.includes(id) ? 0 : 1));
 }
 function openDirectory(screen: "services" | "locations", id?: string) {
  if (route.screen !== "services" && route.screen !== "locations") directoryReturn.current = route;
  navigate(screen, id);
 }
 function back() {
  setPendingOffer(null);
  if (route.screen === "offers" && route.id) { returnTo("offers"); return; }
  if (route.screen === "services" && serviceSection) { returnTo("services", serviceVenue); return; }
  if ((route.screen === "services" || route.screen === "locations") && directoryReturn.current) {
   const previous = directoryReturn.current;
   directoryReturn.current = null;
   navigate(previous.screen, previous.id, { resume: previous.resume, field: previous.field });
   return;
  }
  if (route.screen === "dates") {
   returnTo(route.resume === "review" && canSkipDate ? "review" : "cabin", selectedKey);
   return;
  }
  if (route.screen === "addons") returnTo(selectedPlace.id === "resort" ? "dates" : "cabin", selectedKey);
  else if (route.screen === "review") returnTo(hasAddonStep ? "addons" : "cabin", selectedKey);
  else if (route.screen === "account-info" && window.history.state?.familyDayPrevious) window.history.back();
  else if (route.screen === "favorites" || route.screen === "bookings" || route.screen === "account-info") navigate("account");
  else if (route.screen==="cabin"&&resultReturn.current) returnTo("availability",resultReturn.current.id);
  else if (route.screen === "cabin" && window.history.state?.familyDayPrevious?.startsWith("#availability/")) window.history.back();
  else if(route.screen==="availability") returnTo("home",property);
  else navigate("home", property);
 }
 function moveGallery(step: number) { setGallery(i => Math.max(0, Math.min(images.length - 1, i + step))); }
 const resortResults = property === "resort" && hasDates && availability.connection === "connected";
 const sortAvailability = (a:Cabin,b:Cabin) => {const order={available:0,unknown:1,unavailable:2};return order[getStayAvailability(String(a.id),availability)]-order[getStayAvailability(String(b.id),availability)];};
 const resultPrice = (key:string) => {
  if (!hasDates) return calendarNightlyPrice(key,iso(todayInJeddah()));
  const status=getStayAvailability(key,availability);
  const plan=selectCardOffer(key,from,to,status==="unavailable",browseOffer);
  return getResortPrice(from,to,[],{},{cabinId:key,offerId:plan?.id,extensionHours:plan?.id===browseOffer?browseExtension:0})?.stayAmount??null;
 };
 const compareResultPrices = (a:string,b:string) => {
  const left=resultPrice(a), right=resultPrice(b);
  if(left===null)return right===null?0:1;
  if(right===null)return -1;
  return priceSort==="desc"?right-left:left-right;
 };
 const filtered = cabinData.filter(c => c.property === property && (property !== "resort" || roomFilter === "all" || c.rooms === (roomFilter === "one" ? 1 : 2)) && (property !== "stay" || sectionFilter === "all" || c.id === (sectionFilter === "first" ? 20 : 21))).sort((a,b)=>property==="stay"?a.id-b.id:sortAvailability(a,b));
 const availabilityCounts = summarizeAvailability(filtered.map(c=>String(c.id)),availability);
 function moveCabin(key:string) {
  // Keep dates; extras belong to the original accommodation.
  setExtras(EMPTY_ADDONS);
  const plan=selectCardOffer(key,from,to,getStayAvailability(key,availability)==="unavailable",selectedOffer?.id??browseOffer);
  setOfferCabinId(key);
  setResortOfferId(plan?.id??null);
  setResortExtensionHours(plan?.id===selectedOffer?.id?resortExtensionHours:plan?.id===browseOffer?browseExtension:0);
  navigate("cabin",key);
 }
 function chooseMatchingOffer(id:ResortOfferId){setPendingOffer(id);navigate("dates",selectedKey,{resume:"cabin"});}
 async function shareCabin(){const url=new URL(window.location.href);url.hash=routeHash("cabin",selectedKey);try{if(navigator.share){await navigator.share({title:selectedName,url:url.href});return;}await navigator.clipboard.writeText(url.href);setShareFeedback(true);setTimeout(()=>setShareFeedback(false),2500);}catch(error){if(!(error instanceof DOMException && error.name==="AbortError"))window.prompt("رابط الكوخ",url.href);}}
 const resultProperty = route.id === "all" || PROPERTIES.some(p => p.id === route.id && !p.disabled) ? route.id! : "all";
 const resultPlaces = PROPERTIES.filter(p => !p.disabled && (resultProperty === "all" || p.id === resultProperty));
 const resultIds = (id:string) => [...cabinData.filter(c=>id==="all"||c.property===id).map(c=>String(c.id)), ...(id==="all"||id==="chalet"?["chalet"]:[])];
 const hasLiveResults = hasDates && availability.connection==="connected";
 const visibleResult = (key:string) => !hasLiveResults || (getStayAvailability(key,availability))==="available";
 const matchesSection = (key:string) => resultProperty!=="stay" || sectionFilter==="all" || (sectionFilter==="first"?key==="20":key==="21");
 const resortCabins = cabinData.filter(c=>c.property==="resort");
 const cabinIndex=resortCabins.findIndex(c=>String(c.id)===selectedKey);
 const previousCabin=cabinIndex>0?resortCabins[cabinIndex-1]:undefined;
 const nextCabin=cabinIndex>=0?resortCabins[cabinIndex+1]:undefined;
 const sortedResults = [...cabinData.filter(c=>resultPlaces.some(p=>p.id===c.property)&&(c.property!=="resort"||resultProperty!=="resort"||roomFilter==="all"||c.rooms===(roomFilter==="one"?1:2))).map(c=>({key:String(c.id),cabin:c as Cabin})),...(resultPlaces.some(p=>p.id==="chalet")?[{key:"chalet",cabin:chalet as Cabin}]:[])].filter(item=>visibleResult(item.key)&&matchesSection(item.key)).sort((a,b)=>priceSort==="recommended"?0:compareResultPrices(a.key,b.key));
 const resultCount = (id:string) => resultIds(id).filter(visibleResult).length;
 const isSearchHome = route.screen === "home";
 const dates = <div className="date-fields"><button onClick={() => openDates(null, false, "arrival")} aria-label="اختيار تاريخ الوصول"><CalendarDays size={21}/><span><small>{route.screen === "review" ? "الدخول · 4 عصرًا" : "الوصول"}</small><strong>{label(from)}</strong></span></button><button onClick={() => openDates(null, false, "departure")} aria-label="اختيار تاريخ المغادرة"><CalendarDays size={21}/><span><small>{route.screen === "review" ? `الخروج · ${resortBasePrice?.checkoutLabel ?? "12 ظهرًا"}` : "المغادرة"}</small><strong>{label(to)}</strong></span></button></div>;
 const summary = <section className="selection-summary">{selected ? <img src={selected.images[0]} alt=""/> : <span className="summary-placeholder"><Home/></span>}<div><small>{selectedPlace.shortName} · {selectedPlace.branch}</small><h2>{selectedName}</h2>{route.screen === "review" && selectedPlace.id==="resort" && <button className="text-button" onClick={()=>{editingCabin.current=true;setBrowseOffer(selectedOffer?.id??null);setBrowseExtension(resortExtensionHours);navigate("availability","resort");}}>تعديل الكوخ</button>}{route.screen === "addons" && <button onClick={() => openDates()} aria-label="تعديل موعد الإقامة"><CalendarDays size={16}/>{hasDates ? `${label(from)} — ${label(to)}` : "تحديد موعد الإقامة"}</button>}</div></section>;
 function progress(step: number) {
  if (selectedPlace.id === "resort" && isBookingStep(route.screen)) {
   return <ResortBookingSteps current={route.screen} dateSelected={canSkipDate && !(simplifiedResortBooking && route.screen === "cabin")} onSelect={selectResortStep}/>;
  }
  return <ol className="flow-progress" aria-label="خطوات الاختيار">{(hasAddonStep ? ["المكان والموعد", "الإضافات", "المراجعة"] : ["المكان والموعد", "المراجعة"]).map((item, i) => <li key={item} className={i <= step ? "active" : ""} aria-current={i === step ? "step" : undefined}><span>{i < step ? <Check size={14}/> : n(i + 1)}</span>{item}</li>)}</ol>;
 }
 const card = (c: Cabin) => {
  const key=c.property==="chalet"?"chalet":String(c.id);
  const status=hasDates?getStayAvailability(key,availability):"unknown";
  const isChalet=c.property==="chalet";
  const isResort=c.property==="resort";
  const offers=isResort ? RESORT_OFFERS : otherOffersFor(key);
  return <article className="stay-card" key={key} data-unit-id={key}>
   <button className="favorite-button" onClick={()=>toggleFavorite(key)} aria-pressed={favorites.includes(key)} aria-label={(favorites.includes(key)?"إزالة من المفضلة: ":"إضافة للمفضلة: ")+c.name}><Heart size={21} fill={favorites.includes(key)?"currentColor":"none"}/></button>
   <button className="stay-open" onClick={()=>openSelection(key)} aria-label={"عرض تفاصيل "+c.name}>
    <div className="stay-image"><img src={c.images[0]} alt={c.name} loading={c.id===1||c.id===20?"eager":"lazy"}/>{hasDates&&status!=="unknown"&&<span className={"availability-badge "+status}>{status==="available"?"متاح":"غير متاح"}</span>}</div>
    <div className="stay-info">
     <div className="stay-heading"><h3>{isChalet?"الشاليه":c.name}</h3><span className="capacity"><UsersRound size={16}/>{capacity(c.capacity)}</span></div>
     <div className="stay-features">
      {(isResort||isChalet)&&<span><BedDouble size={16}/>{c.rooms===1?"غرفة":"غرفتان"}</span>}
      {isResort&&c.bathSummary&&<span><Bath size={16}/>{c.bathSummary}</span>}
      {isChalet&&<><span><Bath size={16}/>3 حمامات</span><span><Waves size={16}/>مسبح أطفال</span></>}
      {!isResort&&!isChalet&&<><span><Waves size={16}/>{c.id===20?"مسبحان":"مسبح خاص"}</span><span><Armchair size={16}/>مساحة خارجية</span>{c.id===21&&<span><Volleyball size={16}/>ملعب طائرة</span>}</>}
     </div>
     <p className="card-highlight">{cardHighlights[c.id]??c.description.split("\n")[0]}</p>
     {offers.length>0&&<div className="card-matching-offers">{offers.map(o=><span key={o.id}><Tag size={14}/>{o.title.replace(/^عرض /, "")} · خصم {o.discount}٪</span>)}</div>}
     <AccommodationCardPrice cabinId={key} from={from} to={to} unavailable={status==="unavailable"} browseOffer={isResort?browseOffer:null} extensionHours={browseExtension}/>
     <span className="stay-link">{status==="unavailable"?"التفاصيل ومواعيد أخرى":"عرض التفاصيل والصور"}</span>
    </div>
   </button>
  </article>;
 };
 const chaletCard = card(chalet);

 const renderNavigation = (className: string) => !bookingInProgress && !(route.screen==="account-info"&&route.id==="help") && <nav className={className} aria-label="التنقل الرئيسي">{NAV.map(item => <button key={item.id} aria-current={activeTab === item.id ? "page" : undefined} className={activeTab === item.id ? "active" : ""} onClick={() => {
  if (item.id === "services" || item.id === "locations") { directoryReturn.current=null; navigate(item.id, item.id === "services" ? property : undefined); }
  else navigate(item.id, item.id === "home" ? property : undefined);
 }}><item.icon size={24} fill={item.id === "home" && activeTab === "home" ? "currentColor" : "none"}/><span>{item.label}</span></button>)}</nav>;
 return <div className={"app-shell"+(bookingInProgress?" booking-in-progress":"")} dir="rtl"><header className={"app-header"+(isSearchHome?" home-header":"")}>{isSearchHome ? <><div className="home-brand-row"><button className="home-logo" aria-label="يوم العائلة" onClick={()=>navigate("home",property)}><span><img src={reference.logo} alt="شعار يوم العائلة"/></span></button><button className="home-bell" aria-label="الإشعارات" onClick={()=>setDialog("notifications")}><Bell size={22}/></button></div><h2 className="home-branches-heading">فروعنا</h2><div className="home-destination-tabs home-destination-intro" aria-label="فروع يوم العائلة">{HOME_BRANCHES.map(place=>{if(place.id==="resort") return <ResortIntro key={place.id}/>;if(place.id==="stay") return <StayIntro key={place.id}/>;if(place.id==="chalet") return <ChaletIntro key={place.id}/>;const Icon=DESTINATION_ICONS[place.id]??Home;return <div key={place.id} className={place.disabled?"destination-intro-item branch-intro-pending":"destination-intro-item"}><Icon size={23}/><span>{place.shortName}<small>{place.disabled?"قريبًا":place.branch.replace(/^حي\s+/,"")}</small></span></div>;})}</div></> : <>{(["account","locations"].includes(route.screen)&&!directoryReturn.current || route.screen==="offers"&&!route.id || route.screen==="services"&&!serviceSection&&!directoryReturn.current) ? <span aria-hidden="true" className="header-back-placeholder"/> : <button className="back-button" onClick={back} aria-label="رجوع"><ChevronRight size={25}/></button>}<h1>{title}</h1><div className="header-actions">{!(route.screen==="account-info"&&route.id==="help")&&<button className="icon-button" aria-label="المساعدة والتواصل" onClick={()=>navigate("account-info","help")}><CircleHelp size={23}/></button>}{route.screen==="cabin" && <button className="icon-button" aria-label="مشاركة الإقامة" onClick={shareCabin}>{shareFeedback?<Check size={21}/>:<Share2 size={21}/>}</button>}</div></>}{renderNavigation("desktop-nav")}</header><main className={"main-content view-" + route.screen}>
 {bookingInProgress && <div className="booking-cancel-row"><button type="button" className="text-button booking-cancel-button" onClick={()=>{if(window.confirm("هل تريد إلغاء اختيارك؟"))cancelBooking();}}>إلغاء الاختيار</button></div>}
 {isSearchHome && <section className="booking-controls home-search-card" aria-label="تحديد موعد الإقامة"><div className="section-heading"><h2>حدد موعد إقامتك</h2>{hasDates && <button className="text-button" onClick={()=>{setFrom("");setTo("");}}>مسح التواريخ</button>}</div><div className="date-fields"><button onClick={()=>openDates({screen:"availability",id:"all"},false,"arrival")} aria-label="اختيار تاريخ الوصول"><CalendarDays size={21}/><span><small>الوصول</small><strong>{label(from)}</strong></span></button><button onClick={()=>openDates({screen:"availability",id:"all"},false,"departure")} aria-label="اختيار تاريخ المغادرة"><CalendarDays size={21}/><span><small>المغادرة</small><strong>{label(to)}</strong></span></button></div><button className="primary home-search-button" type="button" onClick={startSearch}><Search size={20}/>بحث</button><button type="button" className="secondary home-browse-all" onClick={browseAll}>استعرض جميع أماكن الإقامة <ChevronLeft size={18}/></button></section>}
 {route.screen === "availability" && <>{hasDates ? <div className="search-date-sticky"><span><CalendarDays size={19}/><strong>{label(from)} – {label(to)} · {nightCountLabel(differenceInCalendarDays(parse(to),parse(from)))}</strong></span><button className="text-button" onClick={()=>openDates()}>تعديل الموعد</button></div> : <button className="secondary results-choose-date" onClick={()=>openDates()}><CalendarDays size={20}/>حدد موعد إقامتك<ChevronLeft size={18}/></button>}<div className="section-heading search-results-title"><h2>{hasDates?"نتائج البحث":"جميع أماكن الإقامة"}</h2><small>{hasLiveResults?"الأماكن المتاحة":"عدد الأماكن"} · {n(sortedResults.length)}</small></div><div className="filter-row search-destination-filters" role="group" aria-label="تصفية نتائج الوجهات">{[{id:"all",shortName:"الكل"}, ...PROPERTIES.filter(p => !p.disabled)].map(p => <button key={p.id} className={resultProperty === p.id ? "active" : ""} aria-pressed={resultProperty === p.id} onClick={() => {setRoomFilter("all");setSectionFilter("all");navigate("availability", p.id);}}>{p.shortName}<span className="search-result-count"> ({n(resultCount(p.id))})</span></button>)}</div><div className="search-sort"><label htmlFor="price-sort">ترتيب حسب</label><select id="price-sort" value={priceSort} onChange={event=>setPriceSort(event.target.value as typeof priceSort)}><option value="recommended">المقترحة</option><option value="asc">السعر من الأقل إلى الأعلى</option><option value="desc">السعر من الأعلى إلى الأقل</option></select></div><div aria-live="polite">{sortedResults.length===0 && <div className="empty-state"><CalendarDays size={32}/><h3>لا توجد أماكن متاحة لهذا الاختيار</h3><button className="primary" onClick={()=>openDates()}>تعديل الموعد</button></div>}{resultProperty==="all" ? <div className="stay-grid">{sortedResults.map(item=>card(item.cabin))}</div> : resultPlaces.filter(p=>resultProperty!=="all"||resultCount(p.id)>0).map(p => <section className="inventory destination-results" key={p.id} aria-label={p.shortName + " · " + p.branch}><div className="section-heading destination-results-heading"><h2>{p.id === "resort" ? "أكواخ المنتجع" : p.id === "stay" ? "أقسام الاستراحة" : "الشاليه"}</h2><small>{p.branch.replace(/^حي\s+/,"")}</small></div>{p.id==="resort" && resultProperty==="resort" && <><div className="inventory-tools"><CabinMap onSelect={openSelection}/><CabinComparison/></div><div className="filter-row result-room-filters" role="group" aria-label="عدد الغرف">{ROOMS.map(item=><button key={item.id} aria-pressed={roomFilter===item.id} className={roomFilter===item.id?"active":""} onClick={()=>setRoomFilter(item.id)}>{item.label}</button>)}</div></>}{p.id==="stay" && resultProperty==="stay" && <div className="inventory-tools"><StayComparison/></div>}{p.id==="chalet" && resultProperty==="chalet" && <div className="inventory-tools"><ChaletMap/></div>}{p.id==="stay" && resultProperty==="stay" && <div className="filter-row section-filters" role="group" aria-label="أقسام الاستراحة">{[{id:"all",label:"الكل"},...SECTIONS].map(item=><button key={item.id} aria-pressed={sectionFilter===item.id} className={sectionFilter===item.id?"active":""} onClick={()=>setSectionFilter(item.id)}>{item.label}</button>)}</div>}<div className="stay-grid">{p.id==="stay" && resultProperty==="stay" && priceSort!=="recommended" ? sortedResults.map(item=>card(item.cabin)) : p.id === "chalet" ? visibleResult("chalet") && chaletCard : cabinData.filter(c => visibleResult(String(c.id)) && matchesSection(String(c.id)) && c.property === p.id && (p.id!=="resort" || resultProperty!=="resort" || roomFilter==="all" || c.rooms===(roomFilter==="one"?1:2))).sort(priceSort==="recommended"?sortAvailability:(a,b)=>compareResultPrices(String(a.id),String(b.id))).map(card)}</div></section>)}</div></>}
 {route.screen === "home" && <div className="home-discover">
   <section className="home-discover-section">
    <div className="section-heading"><h2>عروض مميزة لك</h2><button className="text-button" onClick={()=>navigate("offers")}>عرض الكل <ChevronLeft size={16}/></button></div>
    <div className="home-offers-list" aria-label="عروض مميزة لك">
     {HOME_OFFERS.map(offer => <button key={offer.id} type="button" className="home-offer-tile" onClick={()=>navigate("offers",offer.id)}>
      <img src={offer.image} alt="" loading="lazy"/>
      <span><small>{offer.label} · {offer.daysLabel}</small><strong>{offer.title}</strong><b>خصم {offer.discount}٪</b></span>
     </button>)}
    </div>
   </section>
   <section className="home-discover-section">
    <div className="section-heading"><h2>تجارب يوم العائلة</h2><button type="button" className="text-button" onClick={()=>openDirectory("services","resort")}>عرض الكل <ChevronLeft size={16}/></button></div>
    <div className="home-experience-list">
     {HOME_EXPERIENCES.map(({ title, venue, section, photo, photoPosition, subtitle }) =>
      <button className="home-experience-card" key={title} type="button"
       onClick={() => openDirectory("services", venue + "~" + encodeURIComponent(section))}>
       <img src={photo} alt="" loading="lazy" style={{ objectPosition: photoPosition }}/>
       <span><strong>{title}</strong>{subtitle && <small>{subtitle}</small>}</span>
      </button>
     )}
    </div>
   </section>
   <section className="home-discover-section">
    <div className="section-heading"><h2>بطاقة الولاء</h2></div>
    <a className="home-loyalty-card" href={LOYALTY_CARD_URL} target="_blank" rel="noopener noreferrer">
     <span className="home-loyalty-copy">
      <small>احصل على بطاقة الولاء</small>
      <strong>واكسب ليلة مجانية</strong>
      <span>اختم 3 حجوزات والرابع مجانًا <ChevronLeft size={15} aria-hidden="true"/></span>
     </span>
     <span className="home-loyalty-art" aria-hidden="true">
      <span className="home-loyalty-art-name" dir="ltr">FAMILY DAY</span>
      <span className="home-loyalty-art-stamps"><i>1</i><i>2</i><i>3</i><i><Gift size={13}/></i></span>
     </span>
    </a>
   </section>
   {recent.length>0 && <section className="home-discover-section"><div className="section-heading"><h2>تصفحتها مؤخرا</h2><button className="text-button" onClick={()=>setRecent([])}>حذف</button></div><div className="home-recent-list">{recent.map(key=>{const unit=selectionUnits(key)[0];return unit&&<button key={key} type="button" className="home-recent-card" onClick={()=>openSelection(key)}><img src={unit.images[0]} alt=""/><span><strong>{selectionName(key)}</strong><small>{getProperty(selectionProperty(key))?.shortName}</small></span><ChevronLeft size={16}/></button>})}</div></section>}
   <HomeContact/>
 </div>}
 {route.screen === "cabin" && <>{progress(0)}{images.length > 0 ? <div className="detail-layout"><div className="gallery-block"><div className="hero-gallery" onTouchStart={e => { touch.current = e.touches[0].clientX; }} onTouchEnd={e => { if (touch.current !== null) { const delta = e.changedTouches[0].clientX - touch.current; if (Math.abs(delta) > 45) moveGallery(delta > 0 ? 1 : -1); touch.current = null; } }}><div className="gallery-photo"><img src={images[gallery] ?? images[0]} alt={imageLabels[gallery]||selectedName}/></div><button className="gallery-nav previous" disabled={gallery === 0} onClick={() => moveGallery(-1)} aria-label="الصورة السابقة"><ChevronRight/></button><button className="gallery-nav next" disabled={gallery === images.length - 1} onClick={() => moveGallery(1)} aria-label="الصورة التالية"><ChevronLeft/></button><span className="gallery-count">{n(gallery + 1)} / {n(images.length)}</span><button className="favorite-button" aria-label="حفظ الإقامة في المفضلة" aria-pressed={favorites.includes(selectedKey)} onClick={() => toggleFavorite(selectedKey)}><Heart fill={favorites.includes(selectedKey) ? "currentColor" : "none"}/></button></div><div className="gallery-thumbs">{images.map((src, i) => <button key={src} aria-label={imageLabels[i]||"الصورة " + n(i + 1)} aria-pressed={gallery === i} onClick={() => setGallery(i)}><img src={src} alt=""/></button>)}</div></div><div className="specifications">
   {hasDates && selectedPlace.id !== "resort" && <button className="date-summary" onClick={() => openDates()}><CalendarDays size={19}/><span>{label(from)} — {label(to)}</span><small>تعديل</small></button>}
   {!simplifiedResortBooking && matchingOffers.length>0 && <section className="matching-offer-panel"><strong>عروض مناسبة لموعدك</strong><p>اختر العرض الذي يناسب مدة إقامتك</p>{matchingOffers.map(o=>{const quote=getResortPrice(from,to,[],{},{cabinId:selectedKey,offerId:o.id});return <button key={o.id} type="button" className="matching-offer-option" onClick={()=>chooseMatchingOffer(o.id)}><Tag size={18}/><span><strong>{o.title} · خصم {o.discount}٪</strong><small>{o.timeLabel}{quote?.stayAmount!=null?` · ${n(quote.stayAmount)} ر.س`:""}</small></span><ChevronLeft size={17}/></button>})}</section>}
   {units.map(c => <CabinDetails key={c.id} cabin={c} onPolicy={() => setDialog("policy")}
     checkoutLabel={c.property === "resort" && !simplifiedResortBooking ? resortBasePrice?.checkoutLabel : undefined}
     simplified={simplifiedResortBooking}
     onBrowseServices={() => openDirectory("services", c.property)} />)}
   {selectedPlace.id==="resort" && <nav className="cabin-neighbors" aria-label="التنقل بين الأكواخ"><button className="secondary" disabled={!previousCabin} onClick={()=>previousCabin&&moveCabin(String(previousCabin.id))}><ChevronRight size={18}/><span>الكوخ السابق{previousCabin&&<small>{previousCabin.name}</small>}</span></button><button className="secondary" disabled={!nextCabin} onClick={()=>nextCabin&&moveCabin(String(nextCabin.id))}><span>الكوخ التالي{nextCabin&&<small>{nextCabin.name}</small>}</span><ChevronLeft size={18}/></button></nav>}
  </div></div> : <><div className="hero-gallery"><div className="gallery-photo"><img src={reference.destinations.chalet} alt="شاليه يوم العائلة"/></div></div><div className="chalet-details"><span className="eyebrow">حي المروج</span><h1>الشاليه</h1><VenueMapLink place={selectedPlace}/>{dates}</div></>}<div className={"sticky-action " + "resort-sticky-action"}>{!simplifiedResortBooking && <div className="cabin-booking-price">
    <ResortPriceAction cabinId={selectedKey} price={resortBasePrice}/>
    {hasDates && <button type="button" className="text-button cabin-booking-dates" aria-label="تعديل موعد الإقامة" onClick={() => openDates()}>
     <CalendarDays size={14}/>{label(from)} – {label(to)}
    </button>}
   </div>}<button className="primary" onClick={chooseStay}>{simplifiedResortBooking ? "التالي" : stayBlocked ? "اختيار موعد آخر" : resortBasePrice?.offerIssue ? "عدّل موعد العرض" : getStayAvailability(selectedKey, availability) === "unavailable" ? "اختر موعدا آخر"  : "احجز الآن"}</button></div></>}

 {route.screen === "dates" && selectedPlace.id === "resort" && <>
  {progress(1)}
  <ResortDates key={selectedKey} open cabinId={selectedKey} cabinName={selectedName} simplified={simplifiedResortBooking} from={from} to={to}
   offerId={pendingOffer??selectedOffer?.id} extensionHours={pendingOffer?0:resortExtensionHours} initialField={route.field}
   confirmLabel={route.resume === "review" ? "حفظ الموعد والعودة للمراجعة" : route.resume === "cabin" ? "حفظ الموعد" : simplifiedResortBooking ? "التالي" : "المتابعة للإضافات"}
   onConfirm={confirmCabinDates}/>
 </>}

 {route.screen === "addons" && <>
  {progress(1)}{summary}
  {selectedPlace.id === "resort" ? <>
   <h2 className="addons-page-title">أضف إلى إقامتك</h2><p className="addons-intro">اختر ما يناسب إقامتك، أو تابع بدون إضافات</p>
   <ResortAddons selection={extras} onChange={setExtras}/>
  </> : <section className="addon-section">{allowed.map(a =>
   <div key={a.id} className={"addon-card " + (activeAddons.includes(a.id) ? "chosen" : "")}>
    <label className="addon-choice"><Checkbox checked={activeAddons.includes(a.id)} onCheckedChange={() => toggleAddon(a.id)}/>
     <span><strong>{a.title}</strong><small>{a.description}</small></span><Waves size={26}/>
    </label>
   </div>)}</section>}
  <div className="sticky-action">
   {selectedServices.length > 0 && <div className="booking-price-action" role="status" aria-live="polite" aria-atomic="true">
    <small>مجموع الإضافات</small>
    <strong>{selectedServices.some(item => item.price === undefined) ?
     (extrasSubtotal ? n(extrasSubtotal) + " ر.س + سعر قيد التحديد" : "قيد التحديد") : n(extrasSubtotal) + " ر.س"}</strong>
   </div>}
   <button className="primary" onClick={review}>{activeAddons.length ? "مراجعة الحجز" : "متابعة بدون إضافات"}</button>
  </div>
 </>}

 {route.screen === "review" && <>{progress(hasAddonStep ? 2 : 1)}<div className="page-intro"><h1>راجع اختياراتك</h1><p>{hasAddonStep ? "المكان والموعد والإضافات في مكان واحد" : "المكان والموعد في مكان واحد"}</p></div>{summary}<div className="review-grid"><section className="review-panel"><div className="section-heading"><h2>الموعد</h2>
    {selectedPlace.id === "resort" && <button className="text-button" onClick={() => openDates()}>{simplifiedResortBooking ? "تعديل الموعد والعروض" : selectedOffer ? "تعديل عرض الإقامة" : "اختيار عرض للإقامة"}</button>}
   </div>{dates}{!simplifiedResortBooking && !selectedOffer && matchingOffers.map(o=>{const quote=getResortPrice(from,to,[],{},{cabinId:selectedKey,offerId:o.id});return quote && quote.savings>0 ? <button type="button" key={o.id} className="review-offer-suggestion" onClick={()=>{if(o.shortStay){setPendingOffer(o.id);navigate("dates",selectedKey,{resume:"review"});}else{setOfferCabinId(selectedKey);setResortOfferId(o.id);setResortExtensionHours(0);}}}><Tag size={18}/><span>يمكنك توفير {n(quote.savings)} ر.س مع {o.title}</span><ChevronLeft size={18}/></button>:null;})}{selected && <div className="review-spec"><UsersRound size={20}/>{capacity(selected.capacity)}</div>}</section>{hasAddonStep && <section className="review-panel"><div className="section-heading"><h2>إضافاتك</h2><button className="text-button" onClick={() => navigate("addons", selectedKey)}>تعديل الإضافات</button></div>{activeAddons.length ? <ul className="addon-list">{selectedServices.map(item => {
 const quantity = addonQuantity(item, addonQuantities);
 const price = addonLinePrice(item, addonQuantities, covered);
 return <li key={item.id}><Check size={17}/><span>{item.title}{quantity > 1 && " × " + n(quantity)}</span>{price !== undefined && <span className="addon-review-price">{price === 0 ? "مشمول في الباقة" : n(price) + " ر.س"}</span>}<button type="button" className="review-remove" aria-label={"حذف " + item.title} onClick={() => setExtras(previous => changeAddon(previous, item, 0))}>حذف</button></li>;
})}</ul> : <p role="status">دون إضافات</p>}</section>}</div>{resortTotalPrice && <ResortPriceSummary price={resortTotalPrice}/>}<details className="review-panel policy-preview"><summary>معلومات الإقامة والسياسات</summary>{selectedPlace.id==="resort"?reference.policy.map(p=><div key={p.question}><strong>{p.question}</strong><p>{p.answer}</p></div>):<p>الدخول الساعة 4 مساءً والخروج الساعة 12 ظهرًا.</p>}</details>{!accountSession.signedIn&&<p className="browse-hint review-confirm-note">سجّل الدخول لإكمال الحجز.</p>}<div className="sticky-action review-sticky-action"><div className="booking-price-action" role="status"><small>{reviewPartial?"المجموع الجزئي":"الإجمالي"}</small><strong>{reviewTotal===null?"حدد موعد إقامتك":<>{n(reviewTotal)} <span>ر.س</span></>}</strong></div><button className="primary" disabled={accountSession.signedIn} onClick={()=>{setLoginOpen(true);}}>{accountSession.signedIn?"تأكيد الحجز":"تسجيل الدخول والمتابعة"}</button></div></>}

 {route.screen === "favorites" && <><div className="page-intro"><h1>أماكنك المفضلة</h1><p>كل الأماكن التي حفظتها للرجوع إليها</p></div>{favorites.length ? <div className="stay-grid">{cabinData.filter(c => favorites.includes(String(c.id))).map(card)}{favorites.includes("chalet") && chaletCard}</div> : <div className="empty-state"><Heart size={40}/><h2>لا توجد أماكن في المفضلة</h2><p>احفظ مكانك المفضل بالضغط على أيقونة القلب</p><button className="primary" onClick={browseAll}>استعرض الأماكن</button></div>}</>}
 {route.screen === "locations" && <VenueLocations/>}
 {route.screen === "services" && <Suspense fallback={<p role="status">جار عرض الخدمات…</p>}><ServiceDirectory venue={serviceVenue} selected={serviceSection} onVenueChange={id => navigate("services", id)} onSelect={title => navigate("services", title ? serviceVenue + "~" + encodeURIComponent(title) : serviceVenue)}/></Suspense>}
 {route.screen === "offers" && <OffersShowcase selectedId={route.id} onDetails={id=>navigate("offers",id)} onResortChoose={offer=>{setBrowseOffer(offer);setBrowseExtension(0);navigate("availability","resort");setSearchDatesOpen(true);}} onOtherChoose={venue=>{setBrowseOffer(null);setBrowseExtension(0);setSectionFilter("all");openDates({screen:"availability",id:venue});}}/>} 
 {route.screen === "bookings" && <><div className="filter-row booking-history-tabs" role="group" aria-label="حجوزاتي">{([{id:"upcoming",label:"القادمة"},{id:"past",label:"السابقة"},{id:"cancelled",label:"الملغاة"}] as const).map(item=><button key={item.id} className={bookingTab===item.id?"active":""} aria-pressed={bookingTab===item.id} onClick={()=>setBookingTab(item.id)}>{item.label}</button>)}</div>{!accountSession.signedIn&&<div className="empty-state"><CalendarDays size={42}/><h1>{bookingTab==="upcoming"?"لا توجد حجوزات قادمة":bookingTab==="past"?"لا توجد حجوزات سابقة":"لا توجد حجوزات ملغاة"}</h1><p>{bookingTab==="upcoming"?"تظهر هنا حجوزاتك القادمة.":bookingTab==="past"?"تظهر هنا إقاماتك السابقة.":"تظهر هنا الحجوزات التي تم إلغاؤها."}</p>{bookingTab==="upcoming"&&<button className="primary" onClick={browseAll}>استعرض الأماكن</button>}</div>}</>}
 {route.screen === "bookings" && accountSession.signedIn && <BookingExample key={bookingTab} tab={bookingTab}/>}
 {route.screen === "account" && <AccountMenu session={accountSession} onLogout={()=>setAccountSession({name:"",phone:"",email:"",gender:"",signedIn:false})} onInfo={id=>navigate("account-info",id)} onBookings={()=>navigate("bookings")} onFavorites={()=>navigate("favorites")} onHelp={()=>navigate("account-info","help")}/>}
 {route.screen === "account-info" && <AccountInfo key={route.id} id={route.id} initialVenue={property} session={accountSession} onSession={setAccountSession} onDone={()=>navigate("account")} onInfo={id=>navigate("account-info",id)} onLocations={()=>openDirectory("locations")} onHelp={()=>navigate("account-info","help")} onBrowse={browseAll} onFaq={()=>navigate("account-info","faq")}/>}
 </main>{renderNavigation("bottom-nav")}

 <ResortDates open={searchDatesOpen} from={from} to={to} offerId={browseOffer} extensionHours={browseExtension} onClose={() => setSearchDatesOpen(false)} onConfirm={(arrival, departure, offer, hours) => {
  setFrom(arrival); setTo(departure); setBrowseOffer(offer); setBrowseExtension(hours); setSearchDatesOpen(false);
  navigate("availability","resort");
 }}/>
 <Sheet open={!!sheet} onOpenChange={open => { if (!open) { setSheet(null); setDateNext(null); } }}><SheetContent side="bottom" className="date-sheet" showCloseButton={false} dir="rtl"><div className="sheet-handle"/><SheetClose asChild><button className="sheet-close icon-button" aria-label="إغلاق التقويم"><X size={23}/></button></SheetClose><SheetTitle>{sheet === "availability" ? "المواعيد المتاحة" : "حدد موعد إقامتك"}</SheetTitle><SheetDescription>{(isSearchHome || route.screen==="availability") ? "كل وجهات يوم العائلة" : `${current.shortName} · ${current.branch}`}</SheetDescription><div className="sheet-scroll">{sheet === "availability" && <RadioGroup dir="rtl" className="calendar-places" value={calendarProperty} onValueChange={setCalendarProperty}>{[{ id: "all", name: "كل الوجهات" }, ...PROPERTIES.filter(p => !p.disabled).map(p => ({ id: p.id, name: p.shortName }))].map(p => <label key={p.id} className={calendarProperty === p.id ? "active" : ""}><RadioGroupItem value={p.id}/>{p.name}</label>)}</RadioGroup>}<div className="sheet-date-labels"><span>الوصول<strong>{draftRange?.from ? label(iso(draftRange.from)) : "اختر اليوم"}</strong></span><span>المغادرة<strong>{draftRange?.to ? label(iso(draftRange.to)) : "اختر اليوم"}</strong></span></div><Calendar dayPrice={specificCalendar ? d=>{const key=iso(d);const status=otherCalendar?.key===otherCalendarKey&&otherCalendar.result.connection==="connected"?otherCalendar.result.days.find(day=>day.date===key)?.status:undefined;if(key<iso(todayInJeddah())||status==="unavailable")return null;const amount=calendarNightlyPrice(specificCalendar,key);return amount===null?null:`${n(amount)} ر.س`;} : undefined} dir="rtl" mode="range" min={1} selected={draftRange} onSelect={setDraftRange} month={month} onMonthChange={setMonth} locale={arSA} numerals="latn" disabled={{ before: todayInJeddah() }} formatters={{ formatDay: d => n(d.getDate()), formatCaption: d => d.toLocaleDateString("ar-SA-u-ca-gregory-nu-latn", { month: "long", year: "numeric" }) }} labels={{ labelNext: () => "الشهر التالي", labelPrevious: () => "الشهر السابق", labelNav: () => "التنقل بين الأشهر" }} className="fd-calendar"/>{sheet === "availability" && <><div className="calendar-inventory" aria-live="polite">{PROPERTIES.filter(p => !p.disabled && (calendarProperty === "all" || p.id === calendarProperty)).flatMap(p => (p.id === "chalet" ? [{id:"chalet",name:"الشاليه"}] : cabinData.filter(c => c.property === p.id)).map(c => <div key={c.id}><strong>{c.name}<small>{p.shortName} · {p.branch}</small></strong></div>))}</div></>}</div><button className="primary" disabled={!draftRange?.from || !draftRange.to || draftRange.to <= draftRange.from} onClick={applyDates}>{sheet === "availability" || dateNext?.screen==="availability" ? "عرض الأماكن المتاحة" : "تأكيد التواريخ"}</button></SheetContent></Sheet>
 <Dialog open={loginOpen} onOpenChange={setLoginOpen}><DialogContent className="fd-dialog booking-login-dialog" showCloseButton={false} dir="rtl"><DialogClose asChild><button className="dialog-close icon-button" aria-label="إغلاق"><X size={23}/></button></DialogClose><DialogTitle>تسجيل الدخول</DialogTitle><DialogDescription>اختر طريقة تسجيل الدخول لإكمال حجزك</DialogDescription><LoginMethods phone={accountSession.phone}/></DialogContent></Dialog>
 <Dialog open={!!dialog} onOpenChange={open => { if (!open) setDialog(null); }}><DialogContent className="fd-dialog" showCloseButton={false} dir="rtl"><DialogClose asChild><button className="dialog-close icon-button" aria-label="إغلاق"><X size={23}/></button></DialogClose><DialogTitle>{dialog === "policy" ? "معلومات الإقامة" : "الإشعارات"}</DialogTitle><DialogDescription>{dialog === "policy" ? "معلومات الإقامة والسياسات" : "لا توجد إشعارات جديدة"}</DialogDescription>{dialog === "notifications" && <div className="notification-empty"><Bell size={36}/><p>ستظهر هنا إشعارات الحجوزات والتحديثات عند توفرها.</p></div>}{dialog === "policy" && <div className="policy-content">{current.id==="resort"?reference.policy.map(p=><div key={p.question}><strong>{p.question}</strong><p>{p.answer}</p></div>):<p>الدخول 4 مساءً · الخروج 12 ظهرًا</p>}</div>}</DialogContent></Dialog>
 </div>;
}
