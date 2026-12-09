"use client";

import { useState, type ReactNode } from "react";
import { ChevronLeft, Copy, MapPin, Share2 } from "lucide-react";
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

function LocationRow({ place }: { place: Property }) {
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
  return <li className="branch-location-row">
    <div className="branch-location-line">
      <a className="branch-location-map" href={place.mapUrl} target="_blank" rel="noopener noreferrer" aria-label={"فتح خريطة " + place.name}>
        <span className="branch-location-pin"><MapPin size={20} aria-hidden="true"/></span>
        <span className="branch-location-name"><strong>{place.name}</strong><small>جدة – {place.branch}</small></span>
      </a>
      <div className="branch-location-tools">
        <button type="button" className="branch-location-tool" onClick={share} aria-label={"مشاركة موقع " + place.name} title="مشاركة الموقع"><Share2 size={17} aria-hidden="true"/></button>
      </div>
    </div>
    <a className="branch-location-review" href={REVIEW_LINKS[place.id]} target="_blank" rel="noopener noreferrer" aria-label={"قيّم تجربتك في " + place.name + " على Google"}>قيّم تجربتك <span>· رأيك يهمنا</span></a>
    {feedback === "copied" && <p role="status" className="location-feedback"><Copy size={15} />تم نسخ رابط الموقع</p>}
    {feedback === "link" && <label className="location-feedback">رابط الموقع<input dir="ltr" readOnly value={place.mapUrl} onFocus={event => event.currentTarget.select()} /></label>}
  </li>;
}

export default function VenueLocations({ children }: { children?: ReactNode }) {
  return <section className="branch-locations" aria-label="مواقع فروعنا">
    <ul className="branch-location-list">
      {PROPERTIES.filter(place => !place.disabled && place.mapUrl).map(place => <LocationRow key={place.id} place={place} />)}
    </ul>
    {children && <div className="branch-location-contact">{children}</div>}
    <style>{`
      .app-shell:has(> .view-locations) { display:flex; flex-direction:column; }
      .app-shell:has(> .view-locations) > .app-header { flex-shrink:0; }
      .main-content.view-locations { display:flex; flex-direction:column; flex:1; }
      .branch-locations { display:flex; flex:1; flex-direction:column; gap:24px; margin-block:4px 0; }
      .branch-location-contact { margin-block-start:auto; }
      .branch-location-list { display:grid; gap:18px; margin:0; padding:0; list-style:none; }
      .branch-location-row { min-width:0; padding:4px 12px 6px; border:1px solid var(--border); border-radius:12px; background:#fff; }
      .branch-location-line { display:flex; align-items:center; justify-content:space-between; gap:6px; min-height:54px; }
      .branch-location-map { display:flex; align-items:center; gap:9px; min-width:0; flex:1; min-height:48px; color:var(--primary); text-decoration:none; font-size:clamp(.9rem,3.8vw,1.05rem); font-weight:700; }
      .branch-location-map:hover { text-decoration:underline; }
      .branch-location-pin { display:grid; place-items:center; flex:none; width:36px; height:36px; border-radius:10px; color:var(--brand-text); background:#eef7f8; }
      .branch-location-name { display:grid; gap:2px; }
      .branch-location-name small { color:var(--muted-foreground); font-size:.78rem; font-weight:400; }
      .branch-location-review { display:inline-flex; align-items:center; min-height:36px; gap:5px; margin-inline-start:45px; color:var(--brand-text); font-size:.82rem; text-decoration:underline; text-underline-offset:3px; }
      .branch-location-review span { color:var(--muted-foreground); font-size:.76rem; }
      .branch-location-tools { display:flex; align-items:center; flex:none; }
      .branch-location-tool { display:grid; place-items:center; width:44px; height:44px; padding:0; border:0; border-radius:9px; background:transparent; color:var(--brand-text); }
      .branch-location-tool:hover { background:#eef7f8; }
      .branch-location-map:focus-visible, .branch-location-tool:focus-visible, .branch-location-review:focus-visible { outline:2px solid var(--brand-text); outline-offset:2px; }
      .branch-location-row .location-feedback { margin-block:0 10px; }
    `}</style>
  </section>;
}
