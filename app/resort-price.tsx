import { getNightlyRate, getResortPrice, nightCountLabel, type ResortPrice } from "./resort-pricing";
import { getOtherOfferNightlyRate } from "./stay-pricing";
import { Tag, Clock3 } from "lucide-react";
import { getResortOffer, matchingResortOffers, RESORT_OFFERS, type ResortOfferId } from "./resort-offers";

const number = (value: number) => new Intl.NumberFormat("ar-SA-u-nu-latn").format(value);

export function NightlyPrice({cabinId}: {cabinId?: string}) {
 const original = getNightlyRate(cabinId);
 const rate = (cabinId ? getOtherOfferNightlyRate(cabinId) : null) ?? original;
 if (rate === null) return <span className="nightly-price"><small>حدد موعد إقامتك</small></span>;
 if(original!==null&&rate<original) return <span className="nightly-price"><del>{number(original)} ر.س</del><strong>{number(rate)} <span>ر.س</span></strong><small>/ ليلة · خصم {number(Math.round((original-rate)/original*100))}٪</small></span>;
 return <span className="nightly-price"><strong>{number(rate)} <span>ر.س</span></strong><small>/ ليلة</small></span>;
}

export function selectCardOffer(cabinId:string,from:string,to:string,unavailable:boolean,browseOffer?:ResortOfferId|null) {
 const offers=unavailable?[]:matchingResortOffers(from,to,cabinId);
 return offers.find(o=>o.id===browseOffer);
}

export function AccommodationCardPrice({cabinId, from, to, unavailable, browseOffer, extensionHours = 0, showTotalNote = true}: {
 cabinId:string; from:string; to:string; unavailable:boolean; browseOffer?:ResortOfferId|null; extensionHours?:number; showTotalNote?:boolean;
}) {
 const base = getResortPrice(from,to,[],{},{cabinId});
 const offers = unavailable ? [] : matchingResortOffers(from,to,cabinId);
 if (getResortOffer("midweek", cabinId)) {
  const rate = getNightlyRate(cabinId);
  const candidates = base?.stayAmount != null
   ? [base.stayAmount, ...offers.map(offer => getResortPrice(from, to, [], {}, { cabinId, offerId: offer.id })?.stayAmount).filter((amount): amount is number => amount != null)]
   : rate === null ? [] : [rate, ...RESORT_OFFERS.map(offer => Math.round(rate * (1 - offer.discount / 100)))];
  return <div className="stay-price"><div>
   <span className="nightly-price">{candidates.length > 0
    ? <><small>يبدأ من</small><strong>{number(Math.min(...candidates))} <span>ر.س</span></strong></>
    : <small>السعر قيد التحديد</small>}</span>
   {showTotalNote && <small className="card-stay-total">إجمالي الإقامة حسب العرض والموعد</small>}
  </div></div>;
 }
 const mainOffer = selectCardOffer(cabinId,from,to,unavailable,browseOffer);
 const discount = mainOffer ? getResortPrice(from,to,[],{},{cabinId,offerId:mainOffer.id,extensionHours:mainOffer.id===browseOffer?extensionHours:0}) : null;
 const short = offers.find(o=>o.shortStay&&o.id!==mainOffer?.id);
 const shortPrice = short ? getResortPrice(from,to,[],{},{cabinId,offerId:short.id}) : null;
 return <div className="stay-price"><div>
  {discount?.stayAmount != null && base?.stayAmount != null ? <>
   <div className="card-offer-price"><del>{number(base.stayAmount)} ر.س</del><strong>{number(discount.stayAmount)} <span>ر.س</span></strong></div>
   <small className="card-stay-total">{mainOffer?.shortStay ? "إقامة 10 ساعات" : nightCountLabel(discount.nights)} · خصم {mainOffer?.discount}٪{!mainOffer?.shortStay && ` · ${number(discount.stayAmount/discount.nights)} ر.س / ليلة`}</small>
  </> : base && base.savings > 0 && base.stayAmount !== null && base.baseStayAmount !== null ? <><div className="card-offer-price"><del>{number(base.baseStayAmount)} ر.س</del><strong>{number(base.stayAmount)} <span>ر.س</span></strong></div><small className="card-stay-total">{nightCountLabel(base.nights)} · خصم {number(base.baseStayAmount ? Math.round(base.savings/base.baseStayAmount*100) : 0)}٪ · {number(base.stayAmount/base.nights)} ر.س / ليلة</small></> : base?.stayAmount != null ? <><span className="nightly-price"><strong>{number(base.stayAmount)} <span>ر.س</span></strong><small>إجمالي الإقامة</small></span><small className="card-stay-total">{number(base.stayAmount/base.nights)} ر.س / ليلة</small></> : <NightlyPrice cabinId={cabinId}/>}
  {shortPrice?.stayAmount != null && <small className="card-short-price">عرض 10 ساعات · {number(shortPrice.stayAmount)} ر.س (خصم {short?.discount}٪)</small>}
 </div></div>;
}

export function ResortPriceSummary({ price }: { price: ResortPrice }) {
 const partial = price.unpriced.length > 0;
 return <section className="resort-price-summary" aria-label="ملخص السعر">
  <div className="price-summary-heading"><span>ملخص السعر</span></div>
  {price.offer && <div className="applied-resort-offer"><Tag size={19}/><div><strong>{price.offer.title}</strong>
   <small>{price.baseStayAmount === null ? `خصم ${number(price.offer.discount)}٪ على الإقامة` : `وفّرت ${number(price.savings)} ر.س على الإقامة`}</small></div></div>}
  <dl className="price-breakdown">
   <div><dt>{price.offer?.shortStay ? "سعر الإقامة الأساسي" : "الإقامة · " + nightCountLabel(price.nights)}</dt>
    <dd>{price.baseStayAmount === null ? "حدد موعد إقامتك" : number(price.baseStayAmount) + " ر.س"}</dd></div>
   {price.offer && price.baseStayAmount !== null && <div className="offer-saving"><dt>خصم {number(price.offer.discount)}٪</dt><dd>−{number(price.savings)} ر.س</dd></div>}
   {!price.offer && price.savings > 0 && <div className="offer-saving"><dt>خصم العرض</dt><dd>−{number(price.savings)} ر.س</dd></div>}
   {price.extensionHours > 0 && <div><dt>تمديد {number(price.extensionHours)} {price.extensionHours === 1 ? "ساعة" : "ساعات"}</dt><dd>{number(price.extensionAmount)} ر.س</dd></div>}
   <div><dt>{partial ? "الإضافات المسعّرة" : "الإضافات"}</dt><dd>{price.hasExtras ? partial && price.extrasAmount === 0 ? "بانتظار التسعير" : number(price.extrasAmount) + " ر.س" : "دون إضافات"}</dd></div>
   <div className="price-total"><dt>{partial ? "المجموع الجزئي" : "الإجمالي"}</dt>
    <dd>{price.total === null ? "بانتظار سعر الإقامة" : <>{number(price.total)} <span>ر.س</span></>}</dd></div>
  </dl>
  {price.offer && <p className="offer-stay-times"><Clock3 size={15}/>الدخول 4 عصرًا · الخروج {price.checkoutLabel}{price.offer.shortStay ? " في اليوم التالي" : ""}</p>}
  {partial && <p className="price-pending">بانتظار تسعير {price.unpriced.join("، ")}</p>}
 </section>;
}

export function ResortPriceAction({ price, cabinId, offerPreview }: {
 price: ResortPrice | null; cabinId?: string; offerPreview?: { amount: number; label: string };
}) {
 const amount = price ? price.stayAmount : (offerPreview?.amount ?? (cabinId ? getOtherOfferNightlyRate(cabinId) : null) ?? getNightlyRate(cabinId));
 return <div className="booking-price-action">
  <small>{price ? "سعر الإقامة" : offerPreview?.label ?? "سعر الليلة"}{price?.offer && <span className="sticky-offer-title">{price.offer.title}</span>}</small>
  <strong>{amount === null ? "حدد موعد إقامتك" : <>{number(amount)} <span>ر.س</span></>}</strong>
 </div>;
}
