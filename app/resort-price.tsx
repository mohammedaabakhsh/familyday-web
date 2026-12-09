import { getNightlyRate, nightCountLabel, type ResortPrice } from "./resort-pricing";
import { getOtherOfferNightlyRate } from "./stay-pricing";
import { Tag, Clock3 } from "lucide-react";
import { getResortOffer, matchingResortOffers, type ResortOfferId } from "./resort-offers";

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

export function getAccommodationCardPrice(cabinId: string) {
 const base = getNightlyRate(cabinId);
 if (base === null) return null;
 const tenHours = getResortOffer("ten-hours", cabinId);
 if (tenHours) return { base, amount: base - Math.round(base * tenHours.discount) / 100, unit: "/ 10 ساعات" };
 return { base, amount: getOtherOfferNightlyRate(cabinId) ?? base, unit: "/ ليل ليلى" };
}

export function AccommodationCardPrice({ cabinId }: { cabinId: string }) {
 const price = getAccommodationCardPrice(cabinId);
 if (!price) return null;
 return <div className="stay-price"><div>
  <small className="card-price-prefix">يبدأ من</small>
  <div className="card-offer-price">
   {price.amount < price.base && <del>{number(price.base)} ر.س</del>}
   <strong>{number(price.amount)} <span>ر.س</span>{" "}<small className="card-price-unit">{price.unit}</small></strong>
  </div>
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
