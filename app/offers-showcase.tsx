"use client";

import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import { RESORT_OFFERS, type ResortOfferId } from "./resort-offers";
import reference from "./guide-reference.json";
import serviceCatalog from "./resort-service-catalog.json";
import cabins from "./cabins.json";

type Venue = "resort" | "stay" | "chalet";
const venues: {id:Venue; label:string; branch:string}[] = [
 {id:"resort",label:"المنتجع",branch:"خليج سلمان"},
 {id:"stay",label:"الاستراحة",branch:"خليج سلمان"},
 {id:"chalet",label:"الشاليه",branch:"المروج"},
];

type Offer = {
 id: string; venue: Venue; title: string; category: string; image: string; headline: string;
 terms: string[]; preview?: boolean; choose?: () => void;
};
type Props = {
 selectedId?: string; onDetails: (id: string) => void;
 onResortChoose: (id: ResortOfferId) => void;
 stayOffer?: {price:string; from:string; to:string}; onStayChoose: () => void;
};

export default function OffersShowcase({ selectedId, onDetails, onResortChoose, stayOffer, onStayChoose }: Props) {
 const [venue,setVenue] = useState<Venue>(selectedId === "stay-both" ? "stay" : selectedId === "chalet-preview" ? "chalet" : "resort");
 const offers: Offer[] = RESORT_OFFERS.map(offer => ({
  id: offer.id, venue:"resort", title: offer.title, category: "المنتجع · خليج سلمان",
  image: offer.shortStay ? cabins.find(c=>c.id===1)!.images[0] : reference.destinations.resort,
  headline: `خصم ${offer.discount}٪`,
  terms: offer.terms, choose: () => onResortChoose(offer.id),
 }));
 offers.push({
  id:"cinema-preview", venue:"resort", title:"ليلة سينمائية", category:"السينما · المنتجع",
  image:serviceCatalog.leisure.cinema.image, headline:"خصم 20٪", preview:true,
  terms:["عرض افتراضي للمعاينة فقط، غير متاح للطلب أو الحجز.","جلسة سينما خارجية لمدة 3 ساعات في المساحة الخاصة بالكوخ.","السعر والمدة والشروط النهائية للعرض تحدد لاحقًا."],
 });
 if (stayOffer) offers.push({
  id:"stay-both", venue:"stay", title:"عرض حجز القسمين معًا", category:"الاستراحة · خليج سلمان",
  image:reference.destinations.stay, headline:`${stayOffer.price} ر.س / ليلة`,
  terms:[`من ${stayOffer.from} إلى ${stayOffer.to}`,"يشمل القسمين معًا."], choose:onStayChoose,
 });
 offers.push({
  id:"chalet-preview", venue:"chalet", title:"إقامة عائلية مميزة", category:"الشاليه · المروج",
  image:reference.destinations.chalet, headline:"خصم 15٪", preview:true,
  terms:["عرض افتراضي للمعاينة فقط، غير متاح للحجز.","مثال لعرض إقامة عائلية في الشاليه.","مواعيد العرض والأسعار والشروط النهائية تحدد لاحقًا."],
 });
 const selected = offers.find(offer=>offer.id===selectedId);
 function banner(offer:Offer) {
  return <div className="offer-showcase-banner">
   <img src={offer.image} alt="" loading="lazy"/>
   <div className="offer-showcase-copy">
    <small>{offer.category}</small><h2>{offer.title}</h2><strong>{offer.headline}</strong>
    {offer.preview && <span className="offer-preview-label">للمعاينة فقط</span>}
   </div>
  </div>;
 }
 if (selected) return <article className="offer-showcase-detail">
  {banner(selected)}
  <h1>{selected.title}</h1>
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
   {banner(offer)}
   <button className="secondary offer-showcase-more" onClick={()=>onDetails(offer.id)}>مزيد من المعلومات <ChevronLeft size={17}/></button>
  </article>)}
 </section>}
 </>;
}
