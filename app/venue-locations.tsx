"use client";

import { useState, type ReactNode } from "react";
import { ChevronLeft, Copy, MapPin, Navigation, Share2, Star } from "lucide-react";
import { PROPERTIES, type Property } from "./property-catalog";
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
  return <article className="venue-location" style={{padding:14,border:"1px solid var(--border)",borderRadius:14,background:"#fff"}}>
    <div className="location-title"><img src={place.image} alt="" loading="lazy" style={{width:72,height:62,objectFit:"cover",borderRadius:9,flexShrink:0}}/><div><h2>{place.name}</h2><p>{place.location}</p></div></div>
    <div className="location-actions" style={{gridTemplateColumns:"minmax(0,1fr) 46px",marginTop:12,marginBottom:9}}>
      <a href={place.mapUrl} target="_blank" rel="noopener noreferrer"><Navigation size={17} />فتح الخريطة</a>
      <button type="button" onClick={share} aria-label={"مشاركة موقع " + place.name}><Share2 size={18} aria-hidden="true"/></button>
    </div>
    <a className="venue-review-link" href={REVIEW_LINKS[place.id]} target="_blank" rel="noopener noreferrer"><Star size={17}/> قيّم على Google <ChevronLeft size={15}/></a>
    {feedback === "copied" && <p role="status" className="location-feedback"><Copy size={15} />تم نسخ رابط الموقع</p>}
    {feedback === "link" && <label className="location-feedback">رابط الموقع<input dir="ltr" readOnly value={place.mapUrl} onFocus={event => event.currentTarget.select()} /></label>}
  </article>;
}

export default function VenueLocations({ children }: { children?: ReactNode }) {
  return <section className="venue-locations" aria-label="مواقع فروعنا" style={{gap:12}}>
    {PROPERTIES.filter(place => !place.disabled && place.mapUrl).map(place => <LocationCard key={place.id} place={place} />)}
    <div style={{gridColumn:"1 / -1",marginTop:6}}>{children}</div>
  </section>;
}
