"use client";

import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import { RESORT_OFFERS, type ResortOfferId } from "./resort-offers";
import reference from "./guide-reference.json";
import cabins from "./cabins.json";
import { getNightlyRate } from "./resort-pricing";

type Venue = "resort" | "stay" | "chalet";
const venues: {id:Venue; label:string; branch:string}[] = [
 {id:"resort",label:"المنتجع",branch:"خليج سلمان"},
 {id:"stay",label:"الاستراحة",branch:"خليج سلمان"},
 {id:"chalet",label:"الشاليه",branch:"المروج"},
];

type Offer = {
 id: string; venue: Venue; title: string; category: string; image: string; headline: string; daysLabel?: string;
 terms: string[]; example?: string; choose?: () => void;
};
type Props = {
 selectedId?: string; onDetails: (id: string) => void;
 onResortChoose: (id: ResortOfferId) => void;
 stayOffer?: {price:string; from?:string; to?:string}; onStayChoose: () => void; onChaletChoose: () => void;
};

export default function OffersShowcase({ selectedId, onDetails, onResortChoose, stayOffer, onStayChoose, onChaletChoose }: Props) {
 const [venue,setVenue] = useState<Venue>(selectedId === "stay-both" ? "stay" : selectedId === "chalet-preview" ? "chalet" : "resort");
 const offers: Offer[] = RESORT_OFFERS.map(offer => ({
  id: offer.id, venue:"resort", title: offer.title, category: "المنتجع · خليج سلمان",
  image: offer.shortStay ? cabins.find(c=>c.id===1)!.images[0] : reference.destinations.resort,
  headline: `خصم ${offer.discount}٪`, daysLabel: offer.daysLabel,
  example: (()=>{const rate=getNightlyRate("1");return rate===null?undefined:`بيت الدوم 1: ${rate} ر.س قبل الخصم، ${Math.round(rate*(1-offer.discount/100))} ر.س بعد الخصم`;})(), terms: offer.terms, choose: () => onResortChoose(offer.id),
 }));
 if (stayOffer) offers.push({
  id:"stay-both", venue:"stay", title:"عرض حجز القسمين معًا", category:"الاستراحة · خليج سلمان",
  image:reference.destinations.stay, headline:"خصم 25٪", daysLabel:"عند حجز القسمين معًا",
  example: getNightlyRate("both")===null?undefined:`القسمان معًا: ${getNightlyRate("both")} ر.س قبل الخصم، ${stayOffer.price} ر.س بعد الخصم`,
  terms:[`سعر القسمين بعد الخصم ${stayOffer.price} ر.س لليلة.`,...(stayOffer.from && stayOffer.to ? [`من ${stayOffer.from} إلى ${stayOffer.to}`] : []),"الخصم عند حجز القسم الأول والثاني لنفس الموعد.","لا يشمل الخصم الخدمات الإضافية."], choose:onStayChoose,
 });
 offers.push({
  id:"chalet-preview", venue:"chalet", title:"إقامة عائلية مميزة", category:"الشاليه · المروج",
  image:reference.destinations.chalet, headline:"خصم 15٪", choose:onChaletChoose,
  example: (()=>{const rate=getNightlyRate("chalet");return rate===null?undefined:`${rate} ر.س قبل الخصم، ${Math.round(rate*.85)} ر.س بعد الخصم`;})(),
  terms:["خصم 15٪ على سعر إقامة الشاليه.","اختر موعد الإقامة للاطلاع على السعر بعد الخصم.","الخصم على الإقامة فقط."],
 });
 const selected = offers.find(offer=>offer.id===selectedId);
 function banner(offer:Offer) {
  return <div className="offer-showcase-banner">
   <img src={offer.image} alt="" loading="lazy"/>
   <div className="offer-showcase-copy">
    <small>{offer.category}</small><h2>{offer.title}</h2><strong>{offer.headline}</strong>{offer.daysLabel && <small className="offer-showcase-days">{offer.daysLabel}</small>}
   </div>
  </div>;
 }
 if (selected) return <article className="offer-showcase-detail">
  {banner(selected)}
  <h1>{selected.title}</h1>{selected.example && <p className="offer-price-example">{selected.example}</p>}
  {selected.choose && <><h2>للاستفادة من العرض</h2><ul><li>اختر العرض وحدد موعد إقامتك</li><li>راجع تفاصيل الإقامة قبل إكمال الحجز</li></ul><button className="primary" onClick={selected.choose}>اختيار العرض</button></>}
  <h2>الشروط والأحكام</h2><ul>{selected.terms.map(term=><li key={term}>{term}</li>)}</ul>
 </article>;
 const visible = offers.filter(offer=>offer.venue===venue);
 return <>
  <div className="offer-places" role="group" aria-label="اختر وجهة العروض" style={{marginBottom:16}}>
   {venues.map(item=><button key={item.id} type="button" aria-pressed={venue===item.id} className={venue===item.id?"active":""} onClick={()=>setVenue(item.id)}>{item.label}<small>{item.branch}</small></button>)}
  </div>
  {visible.length===0 ? <div className="empty-state"><h2>لا توجد عروض حاليًا</h2><p>تظهر هنا عروض {venues.find(item=>item.id===venue)?.label} عند توفرها</p></div> : <section className="offers-showcase" aria-label="عروض يوم العائلة">
  {visible.map(offer=><article className="offer-showcase-item" key={offer.id}>
   <button type="button" className="offer-banner-button" onClick={()=>onDetails(offer.id)} aria-label={"مزيد من المعلومات عن "+offer.title}>{banner(offer)}</button>
   <button className="secondary offer-showcase-more" onClick={()=>onDetails(offer.id)}>مزيد من المعلومات <ChevronLeft size={17}/></button>
  </article>)}
 </section>}
 </>;
}
