"use client";

import { Armchair, Bath, BedDouble, Car, Check, ChefHat, ChevronLeft, Clock3, Home, Info, ShieldCheck, Speaker, Toilet, Tv, UsersRound, Volleyball, Waves, Wifi } from "lucide-react";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Exploration } from "./guide-exploration";
import reference from "./guide-reference.json";
import cabinData from "./cabins.json";
import { getProperty } from "./property-catalog";
import { VenueMapLink } from "./venue-locations";
import { chaletGroundFloor, chaletUpperFloor, chaletIndependentMajlis } from "./chalet-data";

type Cabin = typeof cabinData[number];
const guests = (value: number) => value === 2 ? "حتى ضيفين" : `حتى ${value} ${value <= 10 ? "ضيوف" : "ضيفًا"}`;

const resortSummaryHighlights: Partial<Record<number, string[]>> = {
  2: ["بانيو خارجي بخصوصية كاملة"],
  3: ["صالة داخلية واسعة", "باب داخلي يربط برويال"],
  9: ["أكبر أكواخ المنتجع", "باب داخلي يربط بالكلاسيكي"],
  10: ["واجهات زجاجية تطل على الحديقة الخاصة", "جاكوزي داخلي بغرفة النوم"],
};

function DomeAmenities({ cabin, headingId }: { cabin: Cabin; headingId: string }) {
  return <section className="dome-amenities" aria-labelledby={headingId}>
    <h2 id={headingId}>مميزات الإقامة</h2>
    <ul className="dome-highlights">
      <li><Bath size={18}/>بانيو في غرفة النوم</li>
      <li><Waves size={18}/>جاكوزي في المسبح الخاص</li>
    </ul>
    <ul className="dome-equipment">
      {cabin.stayFeatures.map(feature => {
        if (feature.startsWith("غرفة سائق")) return null;
        const soundbar = feature.includes("ساوند بار");
        const Icon = feature.startsWith("واي فاي") ? Wifi : feature.startsWith("تلفزيون") ? Tv : soundbar ? Speaker : Check;
        return <li key={feature}><Icon size={16}/>{soundbar ? "ساوند بار" : feature}</li>;
      })}
    </ul>
  </section>;
}

function FeatureList({ items, compact }: { items: string[]; compact?: boolean }) {
  return <ul className={compact ? "detail-feature-list detail-feature-list-compact" : "detail-feature-list"}>{items.map(item => <li key={item}><Check size={17} /><span>
    {item.split(/((?:و|ب)?عمق(?:\s+مسبح\s+(?:الكبار|الأطفال))?\s+(?:متدرج من \d+ إلى \d+ م|\d+\s+سم)|\d+\s*×\s*\d+(?:\s*م)?|\d+\s*سم)/).map((part, index) => {
      if (/^(?:و|ب)?عمق\s/.test(part) || /^\d+\s*سم$/.test(part)) {
        return <span key={index} dir="rtl" style={{display:"inline-block",whiteSpace:"nowrap"}}>{part}</span>;
      }
      const dimensions = part.match(/^(\d+\s*×\s*\d+)\s*(م)?$/);
      if (dimensions) {
        return <span key={index} dir="rtl" style={{display:"inline-block",whiteSpace:"nowrap"}}><bdi dir="ltr">{dimensions[1]}</bdi>{dimensions[2] && " م"}</span>;
      }
      return part;
    })}
  </span></li>)}</ul>;
}

type Props = {
  cabin: Cabin; onPolicy: () => void; checkoutLabel?: string; simplified?: boolean;
};

export default function CabinDetails({ cabin, onPolicy, checkoutLabel = "12 ظهرًا", simplified = false }: Props) {
  const isResort = cabin.property === "resort";
  const isDome = cabin.kind === "dome";
  const driverRoom = isDome && cabin.stayFeatures.find(feature => feature.startsWith("غرفة سائق"));
  const BathroomIcon = isDome ? Toilet : Bath;
  const isChalet = cabin.property === "chalet";
  const isStayGroundFloor = cabin.property === "stay" && cabin.id === 20;
  
  const place = getProperty(cabin.property)!;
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

  const featuredAmenities = isResort ? resortSummaryHighlights[cabin.id] ?? [] : isChalet
    ? ["مسبح أطفال بزحليقة مزدوجة", "غرفة ألعاب للأطفال", "مجلس مستقل"]
    : ["مسبح الكبار", cabin.id === 20 ? "مسبح الأطفال" : "ملعب كرة الطائرة", "مجلس كبير"];
  const amenities = [...new Set([...featuredAmenities, ...cabin.stayFeatures])];
  const amenitiesHeading = `cabin-${cabin.id}-amenities-heading`;

  return <div className={`detail-body cabin-complete-details${isDome ? " dome-details" : ""}`}>
    <div className="cabin-title">
      <div className="cabin-summary-heading"><h1>{cabin.name}</h1><span>{cabin.suitable}</span></div>
      {!isDome && <VenueMapLink place={place} compact/>}
    </div>
    <dl className="cabin-summary-facts" style={{gridTemplateColumns: "repeat(3, minmax(0, 1fr))"}}>
      <div><dt><UsersRound aria-hidden="true" /><span>سعة الضيوف</span></dt><dd>{guests(cabin.capacity)}</dd></div>
      <div><dt><BedDouble aria-hidden="true" /><span>غرف النوم</span></dt><dd>{cabin.rooms===1 ? (isDome ? "غرفة نوم" : "غرفة واحدة") : "غرفتان"}</dd></div>
      <div><dt><BathroomIcon aria-hidden="true" /><span>الحمامات</span></dt><dd>{cabin.bathrooms===1?"حمام واحد":cabin.bathrooms===2?"حمامان":`${cabin.bathrooms} حمامات`}</dd></div>
    </dl>
    {isDome ? <>
      {cabin.tourUrl && <div className="dome-tour">
        <Exploration secondary title="جولة داخل الكوخ" url={cabin.tourUrl}/>
      </div>}
      <DomeAmenities cabin={cabin} headingId={amenitiesHeading}/>
    </> : amenities.length > 0 && (
      <section className="cabin-amenities" aria-labelledby={amenitiesHeading}>
        <h2 id={amenitiesHeading}>مميزات الإقامة</h2>
        <ul className="cabin-amenities-strip" tabIndex={0} aria-labelledby={amenitiesHeading}>
          {amenities.map(feature => {
            const Icon = feature.startsWith("واي فاي") ? Wifi : feature === "ملعب كرة الطائرة" ? Volleyball : feature.includes("بانيو") ? Bath : feature.includes("مسبح") ? Waves : Check;
            const soundbarSuffix = " (ساوند بار)";
            return <li key={feature}><Icon aria-hidden="true"/>
              {feature.endsWith(soundbarSuffix)
                ? <span>{feature.slice(0, -soundbarSuffix.length)}<br/><span style={{whiteSpace: "nowrap"}}>(ساوند بار)</span></span>
                : feature}
            </li>;
          })}
        </ul>
      </section>
    )}

    {isResort && !isDome && !simplified && highlights.length > 0 && <section className="cabin-highlights" aria-label="أبرز المميزات"><h2>أبرز المميزات</h2><ul>{highlights.map(feature => <li key={feature}><Check size={16}/>{feature}</li>)}</ul></section>}
    {isResort && !isDome && !simplified && cabin.tourUrl && <Exploration secondary title={`استكشفوا مرافق ${cabin.name.replace(/ [12]$/,'')} من الداخل`} url={cabin.tourUrl}/>}
    {cabin.combinedNote && <aside className="cabin-combined-note"><strong>حجز الكوخين معا</strong><p>{cabin.combinedNote}</p></aside>}
    <Accordion type="multiple" className="detail-accordion">
      {isChalet ? <>
        <AccordionItem value="indoor"><AccordionTrigger><span><Home size={21} />داخل الشاليه</span></AccordionTrigger>
          <AccordionContent>
            <h4 className="chalet-floor-heading">الدور الأرضي</h4>
            <FeatureList items={chaletGroundFloor}/>
            <h4 className="chalet-floor-heading">الدور العلوي</h4>
            <FeatureList items={chaletUpperFloor}/>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="independent-majlis"><AccordionTrigger><span><Armchair size={21} />المجلس المستقل</span></AccordionTrigger><AccordionContent><FeatureList items={chaletIndependentMajlis}/></AccordionContent></AccordionItem>
      </> : <AccordionItem value="indoor"><AccordionTrigger><span><Home size={21} />{isResort ? "داخل الكوخ" : cabin.property === "stay" ? "داخل القسم" : "المنطقة الداخلية"}</span></AccordionTrigger>
        <AccordionContent><FeatureList items={cabin.indoor} /></AccordionContent></AccordionItem>}
      <AccordionItem value="outdoor"><AccordionTrigger><span><Armchair size={21} />{isStayGroundFloor ? "المنطقة الخارجية والمسابح" : "المنطقة الخارجية والمسبح"}</span></AccordionTrigger>
        <AccordionContent><FeatureList items={cabin.outdoor} compact={isStayGroundFloor} />{cabin.outdoorNotes?.map(note => <p className="detail-note" key={note}><ShieldCheck size={17} />{note}</p>)}</AccordionContent></AccordionItem>
      <AccordionItem value="kitchen"><AccordionTrigger><span><ChefHat size={21} />تجهيزات المطبخ</span></AccordionTrigger>
        <AccordionContent><FeatureList items={cabin.kitchen} />{cabin.kitchenNote && <p className="detail-note"><Info size={17} />{cabin.kitchenNote}</p>}</AccordionContent></AccordionItem>
      <AccordionItem value="information"><AccordionTrigger><span><Clock3 size={21} />معلومات الإقامة</span></AccordionTrigger>
        <AccordionContent><div className="stay-times"><span>الدخول<strong>4 مساء</strong></span><span>الخروج<strong>{checkoutLabel}</strong></span></div>
          {driverRoom && <p className="detail-note"><Car size={17}/>{driverRoom}</p>}
          {cabin.stayNotes?.map(note=><p key={note} className="detail-note"><Waves size={17}/>{note}</p>)}<button className="policy-row" onClick={onPolicy}>السياسات ومعلومات الإقامة <ChevronLeft size={18}/></button>
        </AccordionContent></AccordionItem>
    </Accordion>
    {isChalet && cabin.tourUrl && <Exploration secondary title="جولة داخل الشاليه" url={cabin.tourUrl}/>}
    {isResort && !isDome && simplified && cabin.tourUrl && <Exploration secondary title="جولة داخل الكوخ" url={cabin.tourUrl}/>}
    {isResort && <><p className="detail-note">{reference.garden.description}</p><Exploration secondary title="استكشف الحديقة المشتركة" url={reference.garden.tour}/></>}
  </div>;
}
