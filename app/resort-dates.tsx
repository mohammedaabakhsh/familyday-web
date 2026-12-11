"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Tag, X } from "lucide-react";
import { arSA } from "date-fns/locale";
import type { DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar";
import { getNightlyRate, getResortPrice, nightCountLabel, calendarNightlyPrice, bookingOffersFor } from "./resort-pricing";
import { RESORT_OFFERS, getResortOffer, getOfferIssue, isOfferDay, nextStayDate, normalizeExtensionHours, offerCheckoutLabel } from "./resort-offers";
import { ResortPriceAction } from "./resort-price";
import type { DateField } from "./booking-navigation";
import { Sheet, SheetContent, SheetTitle, SheetDescription, SheetClose } from "@/components/ui/sheet";
import { loadAvailability, loadCabinCalendar, getStayAvailability, type AvailabilityResult, type CabinCalendarResult } from "./availability";

const number = (v: number) => new Intl.NumberFormat("ar-SA-u-nu-latn").format(v);
const dateKey = (d: Date) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const parseDate = (s: string) => new Date(`${s}T12:00:00`);
const today = () => parseDate(new Intl.DateTimeFormat("en-CA", {timeZone:"Asia/Riyadh",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date()));
const dateLabel = (d?: Date) => d ? d.toLocaleDateString("ar-SA-u-ca-gregory-nu-latn", {day:"numeric",month:"short"}) : "اختر اليوم";
const emptyCalendar: CabinCalendarResult = { connection:"not_configured", days:[] };
const resolveOffer = (id?: string|null, cabinId?: string) => cabinId
 ? getResortOffer(id,cabinId) ?? bookingOffersFor(cabinId).find(plan => plan.id === id) ?? null
 : RESORT_OFFERS.find(plan => plan.id === id) ?? null;
type Props = { open: boolean; simplified?: boolean; cabinId?: string; cabinName?: string; from: string; to: string; offerId?: string | null; extensionHours?: number; initialField?: DateField; confirmLabel?: string; onClose?: () => void; onConfirm: (from: string, to: string, offerId: string | null, extensionHours: number) => void };

export default function ResortDates({open,simplified = false,cabinId,cabinName,from,to,offerId = null,extensionHours = 0,initialField,confirmLabel,onClose,onConfirm}: Props) {
 const [range,setRange] = useState<DateRange>();
 const [month,setMonth] = useState(today);
 const [editing,setEditing] = useState<DateField | null>(null);
 const [draftOfferId,setDraftOfferId] = useState<string | null>(offerId);
 const [extraHours,setExtraHours] = useState(extensionHours);
 const [calendar,setCalendar] = useState<{key:string; result:CabinCalendarResult} | null>(null);
 const [check,setCheck] = useState<{key:string; result:AvailabilityResult} | null>(null);
 const offer = resolveOffer(draftOfferId,cabinId);
 const [offersOpen,setOffersOpen] = useState(false);
 useEffect(() => {
  if (!open) return;
  const initialOffer = resolveOffer(offerId,cabinId);
  setDraftOfferId(initialOffer?.id ?? null);
  setOffersOpen(false);
  setExtraHours(initialOffer?.shortStay ? normalizeExtensionHours(extensionHours) : 0);
  setRange(initialOffer?.shortStay ? from && isOfferDay(parseDate(from), undefined, initialOffer) ? {from:parseDate(from),to:parseDate(nextStayDate(from))} : undefined : from && to ? {from:parseDate(from),to:parseDate(to)} : undefined);
  setEditing(initialField === "departure" && (!from || initialOffer?.shortStay) ? "arrival" : initialField ?? null);
  setMonth(initialField === "departure" && from && to ? parseDate(to) : from ? parseDate(from) : today());
  setCheck(null);
 }, [open,from,to,cabinId,offerId,extensionHours,initialField,simplified]);
 function selectOffer(id: string) {
  const next = resolveOffer(id, cabinId);
  if (next?.id === offer?.id) return;
  setDraftOfferId(next?.id ?? null);
  setExtraHours(0);
  // Only a short stay sets checkout automatically. A nightly rate change
  // must keep the active date field even when both dates already exist.
  if (next?.shortStay) {
   setEditing(null);
   const arrival = range?.from;
   setRange(arrival && isOfferDay(arrival, undefined, next) ? { from: arrival, to: parseDate(nextStayDate(dateKey(arrival))) } : undefined);
  }
 }
 function editField(field: DateField) {
  setEditing(field);
  const day = field === "arrival" ? range?.from : range?.to ?? range?.from;
  if (day) setMonth(day);
 }
 function selectDay(day?: Date) {
  if (!day) return;
  if (offer?.shortStay) {
   setRange({ from: day, to: parseDate(nextStayDate(dateKey(day))) });
   setEditing(null);
  } else if (editing === "departure" && range?.from) {
   if (day <= range.from) return;
   setRange({ from: range.from, to: day });
   setEditing(null);
  } else {
   setRange({ from: day, to: undefined });
   setEditing("departure");
  }
 }
 const monthKey = dateKey(new Date(month.getFullYear(),month.getMonth(),1));
 const calendarKey = `${cabinId ?? ""}:${monthKey}`;
 useEffect(() => {
  if (!open || !cabinId) return;
  const controller = new AbortController();
  loadCabinCalendar({cabinId,month:monthKey},controller.signal).then(result => { if (!controller.signal.aborted) setCalendar({key:calendarKey,result}); }).catch(() => { if (!controller.signal.aborted) setCalendar({key:calendarKey,result:{connection:"error",days:[]}}); });
  return () => controller.abort();
 }, [open,cabinId,monthKey,calendarKey]);
 const arrival = range?.from ? dateKey(range.from) : "";
 const departure = range?.to ? dateKey(range.to) : "";
 const complete = !!arrival && departure > arrival;
 const offerIssue = complete ? getOfferIssue(offer,arrival,departure) : null;
 // A guest can also change only the rate and save the existing dates.
 const offerChanged = draftOfferId !== offerId;
 const otherPlans = cabinId ? bookingOffersFor(cabinId) : [];
 const plans = otherPlans.length ? otherPlans : RESORT_OFFERS.filter(plan => getResortOffer(plan.id, cabinId));
 const resortOfferId = RESORT_OFFERS.find(plan => plan.id === offer?.id)?.id;
 const otherOfferId = otherPlans.length ? offer?.id ?? null : undefined;
 const checkKey = `${cabinId ?? "resort"}:${arrival}:${departure}:${offer?.id ?? ""}:${extraHours}`;
 useEffect(() => {
  if (!open || !complete || offerIssue) return;
  const controller = new AbortController();
  const departureTime = offer?.shortStay ? `${String(2+extraHours).padStart(2,"0")}:00` : "12:00";
  loadAvailability({arrival,departure,...(cabinId ? {cabinId} : {}),arrivalTime:"16:00",departureTime},controller.signal).then(result => { if (!controller.signal.aborted) setCheck({key:checkKey,result}); }).catch(() => { if (!controller.signal.aborted) setCheck({key:checkKey,result:{connection:"error",stays:[]}}); });
  return () => controller.abort();
 }, [open,complete,arrival,departure,checkKey,offerIssue,cabinId,offer?.shortStay,extraHours]);
 const result = check?.key === checkKey ? check.result : null;
 const days = calendar?.key === calendarKey ? calendar.result : emptyCalendar;
 const status = cabinId && result ? getStayAvailability(cabinId,result) : "unknown";
 const blocked = status === "unavailable";
 const rate = getNightlyRate(cabinId);
 const price = complete ? getResortPrice(arrival,departure,[],{},{cabinId,offerId:resortOfferId,otherOfferId,extensionHours:extraHours}) : null;
 const dayStatus = (d:Date) => days.connection === "connected" ? days.days.find(day => day.date === dateKey(d))?.status ?? "unknown" : "unknown";
 const calendarOffer = (_d:Date) => offer;
 const sharedCalendar = {
  dayPrice:cabinId ? (d:Date)=>{ if(dateKey(d)<dateKey(today())||dayStatus(d)==="unavailable") return null; const amount=calendarNightlyPrice(cabinId,dateKey(d),resortOfferId,otherOfferId); return amount===null?null:`${number(amount)} ر.س`; } : undefined,
  dir:"rtl" as const, month, onMonthChange:setMonth, locale:arSA, numerals:"latn" as const, showOutsideDays:false,
  modifiers:{available:(d:Date)=>dayStatus(d)==="available",unavailable:(d:Date)=>dayStatus(d)==="unavailable",outsideOffer:(d:Date)=>!!offer&&!isOfferDay(d, undefined, offer),discountDay:(d:Date)=>!!calendarOffer(d)&&isOfferDay(d,undefined,calendarOffer(d)),weekend:(d:Date)=>!simplified&&[5,6].includes(d.getDay())},
  modifiersClassNames:{available:"resort-day-available",unavailable:"resort-day-unavailable",outsideOffer:"resort-offer-day-outside",discountDay:"calendar-discount-day",weekend:"calendar-weekend"},
  formatters:{formatDay:(d:Date)=>number(d.getDate()),formatCaption:(d:Date)=>d.toLocaleDateString("ar-SA-u-ca-gregory-nu-latn",{month:"long",year:"numeric"})},
  labels:{labelNext:()=>"الشهر التالي",labelPrevious:()=>"الشهر السابق",labelNav:()=>"التنقل بين الأشهر",labelDayButton:(d:Date)=>`${d.toLocaleDateString("ar-SA-u-ca-gregory-nu-latn",{weekday:"long",day:"numeric",month:"long"})}${offer&&!isOfferDay(d, undefined, offer)?"، خارج أيام العرض":""}${cabinId ? dayStatus(d)==="available" ? "، ليلة متاحة" : dayStatus(d)==="unavailable" ? "، ليلة محجوزة" : "" : ""}`},className:"fd-calendar"+(simplified?" panoramic-calendar":"")
 };
 const title = cabinName ? `مواعيد ${cabinName}` : "اختر موعد إقامتك";
 const content = <>
  <div className={cabinId ? "cabin-date-form" : "sheet-scroll"}>
   {!simplified && (cabinId || offer) && <div className="calendar-rate-choice">
    <div className="calendar-rate-heading"><Tag size={16}/>نوع الإقامة</div>
    <div className="calendar-rate-options" role="group" aria-label="نوع الإقامة">
      <button type="button" aria-pressed={!offer} onClick={()=>selectOffer("")}><strong>إقامة عادية</strong><small>السعر الأساسي</small></button>
      {RESORT_OFFERS.map(plan=><button type="button" key={plan.id} aria-pressed={offer?.id===plan.id} onClick={()=>selectOffer(plan.id)}><strong>{plan.title}</strong><small>خصم {number(plan.discount)}٪</small></button>)}
    </div>
   </div>}
   {!simplified && offer && <details className="calendar-offer-terms"><summary>شروط {offer.title}</summary>
    <ul>{offer.terms.map(term => <li key={term}>{term}</li>)}</ul>
   </details>}
   {cabinId ? <div className="sheet-date-labels cabin-date-fields">
    <button type="button" aria-label="تعديل تاريخ الوصول" aria-pressed={editing === "arrival"} onClick={() => editField("arrival")}>
     الوصول · 4 عصرًا<strong>{dateLabel(range?.from)}</strong>
    </button>
    <button type="button" aria-label="تعديل تاريخ المغادرة" aria-pressed={editing === "departure"}
     disabled={!range?.from || !!offer?.shortStay} onClick={() => editField("departure")}>
     المغادرة · {offerCheckoutLabel(offer,extraHours)}<strong>{dateLabel(range?.to)}</strong>
    </button>
   </div> : <div className="sheet-date-labels"><span>الوصول · 4 عصرًا<strong>{dateLabel(range?.from)}</strong></span>
    <span>المغادرة · {offerCheckoutLabel(offer,extraHours)}<strong>{dateLabel(range?.to)}</strong></span></div>}
   <p className="calendar-instruction" aria-live="polite">{offer?.shortStay ? "اختر يوم الوصول لإقامة 10 ساعات" : !range?.from || editing === "arrival" ? "اختر يوم الوصول" : editing === "departure" || !complete ? "اختر يوم المغادرة" : `مدة الإقامة · ${nightCountLabel(price?.nights ?? 0)}`}</p>
   {offer?.shortStay ? <Calendar {...sharedCalendar} mode="single" selected={range?.from} disabled={d=>dateKey(d)<dateKey(today())||!isOfferDay(d, undefined, offer)} onSelect={(_selected, day)=>selectDay(day)}/> :
    <Calendar {...sharedCalendar} mode="range" min={1} selected={range}
     onSelect={(value, day) => { if (cabinId) selectDay(day); else setRange(value); }}
     disabled={d => dateKey(d) < dateKey(today()) || (editing === "departure" && !!range?.from && dateKey(d) <= dateKey(range.from))}/>}
   {simplified && <div className="pilot-offers">
    <button type="button" className="secondary pilot-offers-toggle" aria-expanded={offersOpen} onClick={()=>setOffersOpen(true)}><Tag size={18}/>استعراض العروض{offer && <small>· {offer.title}</small>}</button>
    {offer && !offerIssue && complete && <p className="pilot-saving" role="status">وفّرت {number(price?.savings??0)} ر.س مع {offer.title}</p>}
    <Sheet open={offersOpen} onOpenChange={setOffersOpen}>
      <SheetContent side="bottom" className="pilot-offers-sheet" showCloseButton={false} dir="rtl">
       <div className="sheet-handle"/><SheetClose asChild><button className="sheet-close icon-button" aria-label="إغلاق العروض"><X size={23}/></button></SheetClose>
       <SheetTitle>العروض المتاحة</SheetTitle><SheetDescription>اختر عرضًا لمعاينة الأسعار</SheetDescription>
       <div className="pilot-offers-content">
        {plans.map(plan => <button key={plan.id} type="button" className="pilot-offer-card" aria-pressed={offer?.id===plan.id} onClick={()=>{if(plan.shortStay && !offer?.shortStay && range?.from && range?.to && dateKey(range.to)!==nextStayDate(dateKey(range.from)) && !window.confirm("عرض 10 ساعات لإقامة واحدة. هل تريد تغيير مدة الإقامة؟"))return;selectOffer(plan.id);setOffersOpen(false);}}>
          <span><strong>{plan.title}</strong><b>خصم {plan.discount}٪</b></span><small>{plan.daysLabel} · {plan.timeLabel}</small>{plan.shortStay && <small>إقامة واحدة · تمديد اختياري حسب التوفر</small>}
        </button>)}
        <button type="button" className="pilot-offer-card" aria-pressed={!offer} onClick={()=>{selectOffer("");setOffersOpen(false);}}><span><strong>بدون عرض</strong></span><small>متابعة بالسعر الأساسي</small></button>
       </div>
      </SheetContent>
    </Sheet>
   </div>}
   {offer && <p className="calendar-caption">{offer.shortStay ? "عرض 10 ساعات من الأحد إلى الأربعاء." : `ليالي العرض: ${offer.daysLabel}.`}</p>}
   {offer?.shortStay && <label className="offer-extension">تمديد الإقامة <span>40 ر.س لكل ساعة · حسب التوفر</span><select value={extraHours} onChange={event=>setExtraHours(normalizeExtensionHours(Number(event.target.value)))}>{Array.from({length:9},(_,hours)=><option key={hours} value={hours}>{hours===0?"بدون تمديد — الخروج 2 ليلًا":`+ ${number(hours)} ${hours===1?"ساعة":"ساعات"} — ${offerCheckoutLabel(offer,hours)} (+${number(hours*40)} ر.س)`}</option>)}</select></label>}
   {offerIssue && <p className="offer-date-issue" role="status">{offerIssue}</p>}
   {cabinId && days.connection === "connected" && days.days.some(day => day.status !== "unknown") && <div className="calendar-legend"><span><i className="available-dot"/>ليلة متاحة</span><span><i className="unavailable-dot"/>ليلة غير متاحة</span></div>}
   {complete && !offerIssue && status !== "unknown" && <p className={"range-status " + status} role="status">{blocked ? "المكان غير متاح لكامل هذه المدة. اختر موعدًا آخر." : "المكان متاح لكامل مدة إقامتك"}</p>}
   {complete && !offerIssue && result?.connection === "error" && <p className="range-status" role="status">حاول اختيار الموعد مرة أخرى.</p>}
   {range?.from && <button className="text-button" onClick={()=>{setRange(undefined);setEditing(null);}}>مسح الاختيار</button>}
  </div>
  <div className={cabinId?"sticky-action date-sticky-action":"calendar-sheet-footer"}>
  {cabinId ? <div className="calendar-price-footer"><div><span>{offer ? offer.title : price && rate !== null ? `${number(rate)} ر.س × ${nightCountLabel(price.nights)}` : cabinId ? "للّيلة الواحدة" : "يبدأ من · لليلة الواحدة"}</span><small>{price?.savings ? `وفّرت ${number(price.savings)} ر.س · قبل الإضافات` : offerIssue ? "الموعد خارج العرض" : offer ? "اختر موعدًا مشمولًا بالعرض" : "قبل الإضافات الاختيارية"}</small></div>{simplified && !complete ? <div className="booking-price-action"><small>سعر الإقامة</small><strong>حدد موعدك</strong></div> : <ResortPriceAction cabinId={cabinId} price={price} offerPreview={!price && offer && rate !== null ? {amount:Math.round(rate*(1-offer.discount/100))+(offer.shortStay?extraHours*40:0),label:offer.shortStay?"سعر 10 ساعات":"سعر الليلة بالعرض"} : undefined}/>}</div> : <p className="price-caption">تختلف الأسعار حسب الكوخ. اختر موعدك لعرض سعر كل إقامة.</p>}
  <button className="primary" disabled={(!!editing && !offerChanged) || !complete || !result || blocked || !!offerIssue || result.connection === "error"} onClick={()=>onConfirm(arrival,departure,offer?.id??null,offer?.shortStay?extraHours:0)}><CalendarDays size={18}/>{confirmLabel ?? "عرض الأكواخ لهذا الموعد"}</button>
  </div>
 </>;
 if (cabinId) return <section className="cabin-date-step" aria-label={title}>
  <h2>{title}</h2>
  {content}
 </section>;
 return <Sheet open={open} onOpenChange={value => { if (!value) onClose?.(); }}>
  <SheetContent side="bottom" className="date-sheet resort-date-sheet" showCloseButton={false} dir="rtl">
   <div className="sheet-handle"/>
   <SheetClose asChild><button className="sheet-close icon-button" aria-label="إغلاق التقويم"><X size={23}/></button></SheetClose>
   <SheetTitle>{title}</SheetTitle><SheetDescription>المنتجع · خليج سلمان</SheetDescription>
   {content}
  </SheetContent>
 </Sheet>;
}
