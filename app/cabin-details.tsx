"use client";

import { Armchair, Bath, BedDouble, Map, Check, ChefHat, ChevronLeft, Clock3, DoorOpen, UsersRound, Home, Info, ShieldCheck, UtensilsCrossed, Waves } from "lucide-react";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog";
import cabinData from "./cabins.json";
import { getProperty } from "./property-catalog";
import { VenueMapLink } from "./venue-locations";

type Cabin = typeof cabinData[number];
const guests = (value: number) => value === 2 ? "حتى ضيفين" : `حتى ${value} ${value <= 10 ? "ضيوف" : "ضيفًا"}`;

function FeatureList({ items }: { items: string[] }) {
  return <ul className="detail-feature-list">{items.map(item => <li key={item}><Check size={17} /><span>
    {item.split(/(\d+\s*×\s*\d+(?:\s*م)?|\d+\s*سم)/).map((part, index) =>
      /^\d/.test(part) ? <bdi key={index} dir="ltr">{part}</bdi> : part)}
  </span></li>)}</ul>;
}

type Props = {
  cabin: Cabin; onPolicy: () => void; onBrowseServices: () => void; checkoutLabel?: string;
};

export default function CabinDetails({ cabin, onPolicy, onBrowseServices, checkoutLabel = "12 ظهرًا" }: Props) {
  const isResort = cabin.property === "resort";
  const place = getProperty(cabin.property)!;
  // Resort records contain the complete outdoor list in the source's display order.
  const outside = cabin.pool ? [
    ...cabin.outdoor,
    [cabin.pool, ...(cabin.poolNotes ?? []).map(note => note.replace("عمق المسبح يصل إلى", "بعمق"))].join(" · "),
    ...(cabin.poolFacilities ?? []),
  ] : cabin.outdoor;

  return <div className="detail-body cabin-complete-details">
    <div className="cabin-title">
      <VenueMapLink place={place} />
      {isResort ?
        <div className="cabin-summary-heading"><h1>{cabin.name}</h1><span>{cabin.suitable}</span></div>
      : <>
        <h1>{cabin.name}</h1>
        <p>{cabin.suitable} · {guests(cabin.capacity)}</p>
      </>}
    </div>
    {isResort && <p className="description">{cabin.description}</p>}
    {cabin.id === 1 ? <dl className="cabin-summary-facts" style={{gridTemplateColumns: "repeat(3, minmax(0, 1fr))"}}>
      <div><dt><UsersRound aria-hidden="true" />سعة الضيوف</dt><dd>{guests(cabin.capacity)}</dd></div>
      <div><dt><BedDouble aria-hidden="true" />غرف النوم</dt><dd>غرفة واحدة</dd></div>
      <div><dt><Bath aria-hidden="true" />الحمامات</dt><dd>حمام واحد</dd></div>
    </dl> : <>
    {isResort && cabin.quickFacts &&
      <dl className="cabin-summary-facts">
        <div><dt><UsersRound aria-hidden="true" />السعة</dt><dd>{guests(cabin.capacity)}</dd></div>
        <div><dt><DoorOpen aria-hidden="true" />غرف النوم</dt><dd>{cabin.rooms === 1 ? "غرفة واحدة" : "غرفتان"}</dd></div>
        <div><dt><BedDouble aria-hidden="true" />الأسرّة</dt><dd>{cabin.quickFacts.beds}</dd></div>
        <div><dt><Waves aria-hidden="true" />المسبح الخاص</dt><dd><bdi dir="ltr">{cabin.quickFacts.poolDimensions}</bdi> م{cabin.quickFacts.poolJacuzzi && <> مع جاكوزي</>}</dd></div>
      </dl>}
    </>}
    {cabin.id === 1 && <Dialog>
      <DialogTrigger asChild><button type="button" className="primary" style={{display:"flex", alignItems:"center", justifyContent:"space-between", gap:8, width:"100%", marginTop:16}}><Map size={22} aria-hidden="true"/><span>استكشفوا مرافق بيت الدوم من الداخل</span><ChevronLeft size={20} aria-hidden="true"/></button></DialogTrigger>
      <DialogContent showCloseButton={false} dir="rtl" style={{width:"100vw", maxWidth:"100vw", height:"100dvh", maxHeight:"100dvh", padding:0, border:0, borderRadius:0, gap:0, display:"flex", flexDirection:"column", background:"#071a26", color:"#f1f7f8", overflow:"hidden"}}>
        <header style={{display:"flex", alignItems:"center", justifyContent:"space-between", gap:12, padding:"max(16px, env(safe-area-inset-top)) 16px 16px"}}>
          <DialogTitle>استكشفوا مرافق بيت الدوم من الداخل</DialogTitle>
          <DialogClose asChild><button type="button" style={{border:"1px solid #6dced2", color:"#a1dce0", borderRadius:12, padding:"8px 12px", whiteSpace:"nowrap"}}>رجوع</button></DialogClose>
        </header>
        <DialogDescription className="sr-only">جولة تفاعلية داخل بيت الدوم، يمكنك العودة لإكمال الحجز.</DialogDescription>
        <iframe title="جولة داخل بيت الدوم 1" src="https://familydaystay.com/site/visuals/dome-tour/?from=details&cabin=1" sandbox="allow-scripts allow-same-origin" style={{width:"100%", flex:1, minHeight:0, border:0, display:"block"}} />
      </DialogContent>
    </Dialog>}
    {cabin.combinedNote && <aside className="cabin-combined-note"><strong>حجز الكوخين معا</strong><p>{cabin.combinedNote}</p></aside>}
    <Accordion type="multiple" className="detail-accordion">
      <AccordionItem value="indoor"><AccordionTrigger><span><Home size={21} />{isResort ? "داخل الكوخ" : "المنطقة الداخلية"}</span></AccordionTrigger>
        <AccordionContent><FeatureList items={cabin.indoor} /></AccordionContent></AccordionItem>
      <AccordionItem value="outdoor"><AccordionTrigger><span><Armchair size={21} />المنطقة الخارجية والمسبح</span></AccordionTrigger>
        <AccordionContent><FeatureList items={outside} />{cabin.outdoorNotes?.map(note => <p className="detail-note" key={note}><ShieldCheck size={17} />{note}</p>)}</AccordionContent></AccordionItem>
      <AccordionItem value="kitchen"><AccordionTrigger><span><ChefHat size={21} />تجهيزات المطبخ</span></AccordionTrigger>
        <AccordionContent><FeatureList items={cabin.kitchen} />{cabin.kitchenNote && <p className="detail-note"><Info size={17} />{cabin.kitchenNote}</p>}</AccordionContent></AccordionItem>
      <AccordionItem value="features"><AccordionTrigger><span><BedDouble size={21} />مميزات الإقامة</span></AccordionTrigger>
        <AccordionContent><FeatureList items={cabin.stayFeatures} /></AccordionContent></AccordionItem>
      {!!cabin.availableServices?.length && <AccordionItem value="services"><AccordionTrigger><span><UtensilsCrossed size={21} />الخدمات المتاحة</span></AccordionTrigger>
        <AccordionContent>
          <div className="available-service-list">{cabin.availableServices.map(service =>
            <div key={service.title}><strong>{service.title}</strong><p>{service.detail}</p></div>)}</div>
          <button className="cabin-source-link" onClick={onBrowseServices}>تصفح خدمات {place.shortName}<ChevronLeft size={17} /></button>
        </AccordionContent></AccordionItem>}
      <AccordionItem value="information"><AccordionTrigger><span><Clock3 size={21} />{isResort ? "معلومات الإقامة" : "معلومات الإقامة والسياسات"}</span></AccordionTrigger>
        <AccordionContent><div className="stay-times"><span>الدخول<strong>4 مساء</strong></span><span>الخروج<strong>{checkoutLabel}</strong></span></div>
          {isResort ? <p className="detail-note"><Waves size={17} />{cabin.id === 1 ? "يُسمح للأطفال باستخدام مسبح الكوخ بإشراف أهلهم. يُرجى إشراف الأهل على الأطفال في المسبح طوال الوقت" : "مسابح الأكواخ مخصصة للكبار، ويسمح للأطفال باستخدامها تحت إشراف ذويهم طوال الوقت"}</p> :
            <button className="policy-row" onClick={onPolicy}>السياسات ومعلومات الإقامة <ChevronLeft size={18} /></button>}
        </AccordionContent></AccordionItem>
    </Accordion>
  </div>;
}
