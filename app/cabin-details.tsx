"use client";

import { useEffect, useRef, useState } from "react";

import { Armchair, Bath, BedDouble, Map, Check, ChefHat, ChevronLeft, ChevronRight, Clock3, DoorOpen, UsersRound, Home, Info, ShieldCheck, UtensilsCrossed, Waves, Wifi } from "lucide-react";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Exploration } from "./guide-exploration";
import reference from "./guide-reference.json";
import cabinData from "./cabins.json";
import { getProperty } from "./property-catalog";
import { VenueMapLink } from "./venue-locations";
import { chaletGroundFloor, chaletUpperFloor, chaletIndependentMajlis } from "./chalet-data";

type Cabin = typeof cabinData[number];
const guests = (value: number) => value === 2 ? "حتى ضيفين" : `حتى ${value} ${value <= 10 ? "ضيوف" : "ضيفًا"}`;

const domeHighlights = ["بانيو داخلي في غرفة النوم", "جاكوزي وسرير تشميس داخل المسبح"];
const greekHighlights = ["تصميم مستوحى من الطراز اليوناني"];
const resortSummaryHighlights: Partial<Record<number, string[]>> = {
  1: domeHighlights,
  2: ["بانيو خارجي بخصوصية كاملة"],
  3: ["صالة داخلية واسعة", "باب داخلي يربطه برويال عند حجز الكوخين معًا"],
  4: greekHighlights,
  5: ["طابع أفريقي بلمسات من الخشب والبامبو والقش"],
  6: ["طابع بوهيمي بلمسات مستوحاة من الطبيعة"],
  7: ["تصميم داخلي بلمسات فرنسية أنيقة"],
  8: ["تصميم مستوحى من الطراز الريفي الأوروبي"],
  9: ["أكبر أكواخ المنتجع", "باب داخلي يربطه بالكوخ الكلاسيكي عند حجز الكوخين معًا"],
  10: ["واجهات زجاجية تطل على الحديقة الخاصة", "بانيو بجاكوزي داخل غرفة النوم"],
  12: domeHighlights,
  13: greekHighlights,
};

function FeatureList({ items }: { items: string[] }) {
  return <ul className="detail-feature-list">{items.map(item => <li key={item}><Check size={17} /><span>
    {item.split(/(\d+\s*×\s*\d+(?:\s*م)?|\d+\s*سم)/).map((part, index) =>
      /^\d/.test(part) ? <bdi key={index} dir="ltr">{part}</bdi> : part)}
  </span></li>)}</ul>;
}

type Props = {
  cabin: Cabin; onPolicy: () => void; onBrowseServices: () => void; checkoutLabel?: string; simplified?: boolean;
};

export default function CabinDetails({ cabin, onPolicy, onBrowseServices, checkoutLabel = "12 ظهرًا", simplified = false }: Props) {
  const isResort = cabin.property === "resort";
  const isChalet = cabin.property === "chalet";
  
  const place = getProperty(cabin.property)!;
  // Resort records contain the complete outdoor list in the source's display order.
  const outside = cabin.pool ? [
    ...cabin.outdoor,
    [cabin.pool, ...(cabin.poolNotes ?? []).map(note => note.replace("عمق المسبح يصل إلى", "بعمق"))].join(" · "),
    ...(cabin.poolFacilities ?? []),
  ] : cabin.outdoor;

  const pool = cabin.outdoor.find(item => item.includes("مسبح خاص")) ?? cabin.pool ?? "";
  const size = pool.match(/(\d+\s*×\s*\d+)\s*م/);
  const depth = pool.match(/عمق\s*(\d+)\s*سم/);
  const highlights: string[] = [];
  if (pool.includes("مسبح خاص")) highlights.push(size ? `مسبح خاص ${size[1]} م` : "مسبح خاص");
  if (depth) highlights.push(`عمق ${depth[1]} سم`);
  if (pool.includes("جاكوزي")) highlights.push("جاكوزي بالمسبح");
  const bath = [...cabin.indoor, ...cabin.outdoor].find(item => item.includes("بانيو"));
  if (bath) highlights.push(bath.includes("خارجي") ? "بانيو خارجي" : bath.includes("جاكوزي") ? "بانيو مع جاكوزي" : "بانيو داخلي");
  if (cabin.outdoor.includes("جلسة خارجية")) highlights.push("جلسة خارجية");

  const summaryHighlights = isResort ? resortSummaryHighlights[cabin.id] : undefined;
  const amenitiesStrip = useRef<HTMLUListElement>(null);
  const [amenitiesEdges, setAmenitiesEdges] = useState({ start: true, end: true });

  useEffect(() => {
    const strip = amenitiesStrip.current;
    if (!strip) return;
    const update = () => {
      const offset = Math.max(0, -strip.scrollLeft);
      const limit = strip.scrollWidth - strip.clientWidth;
      const start = offset < 2;
      const end = offset >= limit - 2;
      setAmenitiesEdges(previous => previous.start === start && previous.end === end ? previous : { start, end });
    };
    const observer = new ResizeObserver(update);
    observer.observe(strip);
    strip.addEventListener("scroll", update, { passive: true });
    update();
    return () => {
      observer.disconnect();
      strip.removeEventListener("scroll", update);
    };
  }, [cabin.id]);

  function scrollAmenities(direction: 1 | -1) {
    const strip = amenitiesStrip.current;
    if (!strip) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    strip.scrollBy({ left: strip.clientWidth * .65 * direction, behavior: reducedMotion ? "instant" : "smooth" });
  }


  return <div className="detail-body cabin-complete-details">
    <div className={cabin.id === 1 ? "cabin-title dome-preview-title" : "cabin-title"}>
      <div className="cabin-summary-heading"><h1>{cabin.name}</h1><span>{cabin.suitable}</span></div>
      <VenueMapLink place={place} compact/>
    </div>
    {cabin.id !== 1 && (summaryHighlights ? (
      <ul className="description" style={{ listStyleType: "disc", paddingInlineStart: "1.25em" }}>
        {summaryHighlights.map(feature => <li key={feature}>{feature}</li>)}
      </ul>
    ) : <p className="description">{cabin.description}</p>)}
    <dl className="cabin-summary-facts" style={{gridTemplateColumns: "repeat(3, minmax(0, 1fr))"}}>
      <div><dt><UsersRound aria-hidden="true" />سعة الضيوف</dt><dd>{guests(cabin.capacity)}</dd></div>
      <div><dt><BedDouble aria-hidden="true" />غرف النوم</dt><dd>{cabin.rooms===1?"غرفة واحدة":"غرفتان"}</dd></div>
      <div><dt><Bath aria-hidden="true" />الحمامات</dt><dd>{cabin.bathrooms===1?"حمام واحد":cabin.bathrooms===2?"حمامان":`${cabin.bathrooms} حمامات`}</dd></div>
    </dl>
    {cabin.id === 1 && (
      <section className="cabin-amenities" aria-labelledby="dome-amenities-heading">
        <div className="cabin-amenities-heading">
          <h2 id="dome-amenities-heading">مميزات الإقامة</h2>
          <div className="cabin-amenities-controls" aria-label="التنقل بين المميزات">
            <button type="button" aria-label="المميزات السابقة" disabled={amenitiesEdges.start} onClick={() => scrollAmenities(1)}><ChevronRight aria-hidden="true"/></button>
            <button type="button" aria-label="المزيد من المميزات" disabled={amenitiesEdges.end} onClick={() => scrollAmenities(-1)}><ChevronLeft aria-hidden="true"/></button>
          </div>
        </div>
        <ul className="cabin-amenities-strip" ref={amenitiesStrip} tabIndex={0} aria-labelledby="dome-amenities-heading">
          <li><Bath aria-hidden="true"/>بانيو داخلي بغرفة النوم</li>
          <li><Waves aria-hidden="true"/>جاكوزي وسرير تشميس داخل المسبح</li>
          {cabin.stayFeatures.map(feature => (
            <li key={feature}>{feature.startsWith("واي فاي") ? <Wifi aria-hidden="true"/> : <Check aria-hidden="true"/>}{feature}</li>
          ))}
        </ul>
      </section>
    )}

    {isResort && !simplified && highlights.length > 0 && <section className="cabin-highlights" aria-label="أبرز المميزات"><h2>أبرز المميزات</h2><ul>{highlights.map(feature => <li key={feature}><Check size={16}/>{feature}</li>)}</ul></section>}
    {isResort && !simplified && cabin.tourUrl && <Exploration secondary title={`استكشفوا مرافق ${cabin.name.replace(/ [12]$/,'')} من الداخل`} url={cabin.tourUrl}/>}
    {cabin.combinedNote && <aside className="cabin-combined-note"><strong>حجز الكوخين معا</strong><p>{cabin.combinedNote}</p></aside>}
    <Accordion type="multiple" className="detail-accordion">
      {isChalet ? <>
        <AccordionItem value="ground-floor"><AccordionTrigger><span><Home size={21} />الدور الأرضي</span></AccordionTrigger><AccordionContent><FeatureList items={chaletGroundFloor}/></AccordionContent></AccordionItem>
        <AccordionItem value="upper-floor"><AccordionTrigger><span><BedDouble size={21} />الدور العلوي</span></AccordionTrigger><AccordionContent><FeatureList items={chaletUpperFloor}/></AccordionContent></AccordionItem>
        <AccordionItem value="independent-majlis"><AccordionTrigger><span><Armchair size={21} />المجلس المستقل</span></AccordionTrigger><AccordionContent><FeatureList items={chaletIndependentMajlis}/></AccordionContent></AccordionItem>
      </> : <AccordionItem value="indoor"><AccordionTrigger><span><Home size={21} />{isResort ? "داخل الكوخ" : "المنطقة الداخلية"}</span></AccordionTrigger>
        <AccordionContent><FeatureList items={cabin.indoor} /></AccordionContent></AccordionItem>}
      <AccordionItem value="outdoor"><AccordionTrigger><span><Armchair size={21} />المنطقة الخارجية والمسبح</span></AccordionTrigger>
        <AccordionContent><FeatureList items={outside} />{cabin.outdoorNotes?.map(note => <p className="detail-note" key={note}><ShieldCheck size={17} />{note}</p>)}</AccordionContent></AccordionItem>
      <AccordionItem value="kitchen"><AccordionTrigger><span><ChefHat size={21} />تجهيزات المطبخ</span></AccordionTrigger>
        <AccordionContent><FeatureList items={cabin.kitchen} />{cabin.kitchenNote && <p className="detail-note"><Info size={17} />{cabin.kitchenNote}</p>}</AccordionContent></AccordionItem>
      {cabin.id !== 1 && <AccordionItem value="features"><AccordionTrigger><span><BedDouble size={21} />مميزات الإقامة</span></AccordionTrigger>
        <AccordionContent><FeatureList items={cabin.stayFeatures} /></AccordionContent></AccordionItem>}
      {!!cabin.availableServices?.length && <AccordionItem value="services"><AccordionTrigger><span><UtensilsCrossed size={21} />الخدمات المتاحة</span></AccordionTrigger>
        <AccordionContent>
          <div className="available-service-list">{cabin.availableServices.map(service =>
            <div key={service.title}><strong>{service.title}</strong><p>{service.detail}</p></div>)}</div>
          <button className="cabin-source-link" onClick={onBrowseServices}>تصفح خدمات {place.shortName}<ChevronLeft size={17} /></button>
        </AccordionContent></AccordionItem>}
      <AccordionItem value="information"><AccordionTrigger><span><Clock3 size={21} />{isResort ? "معلومات الإقامة" : "معلومات الإقامة والسياسات"}</span></AccordionTrigger>
        <AccordionContent><div className="stay-times"><span>الدخول<strong>4 مساء</strong></span><span>الخروج<strong>{checkoutLabel}</strong></span></div>
          {cabin.stayNotes?.map(note=><p key={note} className="detail-note"><Waves size={17}/>{note}</p>)}<button className="policy-row" onClick={onPolicy}>السياسات ومعلومات الإقامة <ChevronLeft size={18}/></button>
        </AccordionContent></AccordionItem>
    </Accordion>
    {isChalet && cabin.tourUrl && <Exploration secondary title="جولة داخل الشاليه" url={cabin.tourUrl}/>}
    {isResort && simplified && cabin.tourUrl && <Exploration secondary title="جولة داخل الكوخ" url={cabin.tourUrl}/>}
    {isResort && <><p className="detail-note">{reference.garden.description}</p><Exploration secondary title="استكشف الحديقة المشتركة" url={reference.garden.tour}/></>}
  </div>;
}
