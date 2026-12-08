"use client";

import { useState } from "react";
import { ChevronLeft, Copy, MapPin, Navigation, Share2, Phone, MessageCircle, Star } from "lucide-react";
import { PROPERTIES, type Property } from "./property-catalog";
import reference from "./guide-reference.json";
export const REVIEW_LINKS: Record<string,string> = {
  resort:"https://search.google.com/local/writereview?placeid=ChIJkfXGX69nwRURYJSW6ifyHqY",
  stay:"https://search.google.com/local/writereview?placeid=ChIJ9cqaFpNnwRURFlcvpptWW_4",
  chalet:"https://search.google.com/local/writereview?placeid=ChIJBx9eaoVnwRURtljowMtrzV4",
};

export function VenueMapLink({ place, compact = false }: { place: Property; compact?: boolean }) {
  if (!place.mapUrl) return null;
  return <a className="venue-map-link" style={compact ? { fontSize: "0.8125rem" } : undefined} href={place.mapUrl} target="_blank" rel="noopener noreferrer">
    <MapPin size={compact ? 14 : 16} /><span>موقع {place.shortName} · {place.branch}</span><ChevronLeft size={compact ? 13 : 15} />
  </a>;
}

function LocationCard({ place }: { place: Property }) {
  const [feedback, setFeedback] = useState<"copied" | "link" | null>(null);
  async function share() {
    setFeedback(null);
    try {
      if (navigator.share) {
        await navigator.share({ title: place.name, text: place.name + " · " + place.location, url: place.mapUrl });
        return;
      }
      await navigator.clipboard.writeText(place.mapUrl);
      setFeedback("copied");
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) setFeedback("link");
    }
  }
  return <article className="venue-location">
    <div className="location-title"><MapPin size={23} /><div><h2>{place.name}</h2><p>{place.location}</p></div></div>
    <div className="location-actions">
      <a href={place.mapUrl} target="_blank" rel="noopener noreferrer"><Navigation size={17} />فتح الخريطة</a>
      <button type="button" onClick={share}><Share2 size={17} />مشاركة الموقع</button>
    </div>
    <a className="venue-review-link" href={REVIEW_LINKS[place.id]} target="_blank" rel="noopener noreferrer"><Star size={17}/> قيّم تجربتك على Google <ChevronLeft size={15}/></a>
    {feedback === "copied" && <p role="status" className="location-feedback"><Copy size={15} />تم نسخ رابط الموقع</p>}
    {feedback === "link" && <label className="location-feedback">رابط الموقع<input dir="ltr" readOnly value={place.mapUrl} onFocus={event => event.currentTarget.select()} /></label>}
  </article>;
}

export default function VenueLocations() {
  const phone = reference.phones.resort;
  return <section className="venue-locations" aria-label="وجهات يوم العائلة">
    {PROPERTIES.filter(place => !place.disabled && place.mapUrl).map(place => <LocationCard key={place.id} place={place} />)}
    {phone && <div className="locations-shared-contact"><h2>التواصل</h2>
<div className="location-actions contact-actions"><a href={`tel:${phone}`}><Phone size={17}/><bdi>{phone}</bdi></a><a href={`https://wa.me/${phone.replace(/\D/g,"")}`} target="_blank" rel="noopener noreferrer"><MessageCircle size={17}/>واتساب</a></div>
    </div>}
  </section>;
}
