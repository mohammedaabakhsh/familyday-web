"use client";

import { useState, type ReactNode } from "react";
import { ChevronLeft, Copy, MapPin, Share2 } from "lucide-react";
import { PROPERTIES, type Property } from "./property-catalog";
export const REVIEW_LINKS: Partial<Record<string, string>> = {
  resort: "https://search.google.com/local/writereview?placeid=ChIJkfXGX69nwRURYJSW6ifyHqY",
  stay: "https://search.google.com/local/writereview?placeid=ChIJ9cqaFpNnwRURFlcvpptWW_4",
  chalet: "https://search.google.com/local/writereview?placeid=ChIJBx9eaoVnwRURtljowMtrzV4",
};

export function VenueMapLink({ place }: { place: Property }) {
  if (!place.mapUrl) return null;
  return (
    <a className="venue-map-link" href={place.mapUrl} target="_blank" rel="noopener noreferrer">
      <MapPin size={16} />
      <span>
        موقع {place.shortName} · {place.branch}
      </span>
      <ChevronLeft size={15} />
    </a>
  );
}

function LocationRow({ place }: { place: Property }) {
  const [feedback, setFeedback] = useState<"copied" | "link" | null>(null);
  async function share() {
    setFeedback(null);
    if (navigator.share) {
      try {
        await navigator.share({
          title: place.name,
          text: place.name + " · " + place.location,
          url: place.mapUrl,
        });
        return;
      } catch (error) {
        // Closing the native share sheet is not consent to overwrite the clipboard.
        if (error instanceof DOMException && error.name === "AbortError") return;
        setFeedback("link");
        return;
      }
    }
    try {
      await navigator.clipboard.writeText(place.mapUrl);
      setFeedback("copied");
    } catch {
      setFeedback("link");
    }
  }
  return (
    <li className="branch-location-row">
      <div className="branch-location-line">
        <a
          className="branch-location-map"
          href={place.mapUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={"فتح خريطة " + place.name}
        >
          <span className="branch-location-pin">
            <MapPin size={20} aria-hidden="true" />
          </span>
          <span className="branch-location-name">
            <strong>{place.name}</strong>
            <small>جدة – {place.branch}</small>
          </span>
        </a>
        <div className="branch-location-tools">
          <button
            type="button"
            className="branch-location-tool"
            onClick={share}
            aria-label={"مشاركة موقع " + place.name}
            title="مشاركة الموقع"
          >
            <Share2 size={17} aria-hidden="true" />
          </button>
        </div>
      </div>
      {REVIEW_LINKS[place.id] && (
        <a
          className="branch-location-review"
          href={REVIEW_LINKS[place.id]}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={"قيّم تجربتك في " + place.name + " على Google"}
        >
          <span>رأيك يهمنا قيّم تجربتك</span>
        </a>
      )}
      {feedback === "copied" && (
        <p role="status" className="location-feedback">
          <Copy size={15} />
          تم نسخ رابط الموقع
        </p>
      )}
      {feedback === "link" && (
        <label className="location-feedback">
          انسخ رابط الموقع يدويًا
          <input
            dir="ltr"
            readOnly
            aria-label={"رابط " + place.name}
            value={place.mapUrl}
            onFocus={(event) => event.currentTarget.select()}
            onClick={(event) => event.currentTarget.select()}
          />
        </label>
      )}
    </li>
  );
}

export default function VenueLocations({ children }: { children?: ReactNode }) {
  return (
    <section className="branch-locations" aria-label="مواقع فروعنا">
      <ul className="branch-location-list">
        {PROPERTIES.filter((place) => !place.disabled && place.mapUrl).map((place) => (
          <LocationRow key={place.id} place={place} />
        ))}
      </ul>
      {children && <div className="branch-location-contact">{children}</div>}
      <style>{`
      .app-shell:has(> .view-locations) { display:flex; flex-direction:column; }
      .app-shell:has(> .view-locations) > .app-header { flex-shrink:0; }
      .main-content.view-locations { display:flex; flex-direction:column; flex:1; }
      .branch-locations { display:flex; flex:1; flex-direction:column; gap:24px; margin-block:4px 0; }
      .branch-location-list { display:grid; flex:1; align-content:space-between; gap:24px; margin:0; padding:0; list-style:none; }
      .branch-location-row { min-width:0; padding:4px 12px 6px; border:1px solid var(--border); border-radius:12px; background:#fff; }
      .branch-location-line { display:flex; align-items:center; justify-content:space-between; gap:6px; min-height:54px; }
      .branch-location-map { display:flex; align-items:center; gap:9px; min-width:0; flex:1; min-height:48px; color:var(--primary); text-decoration:none; font-size:clamp(.9rem,3.8vw,1.05rem); font-weight:700; }
      .branch-location-map:hover { text-decoration:underline; }
      .branch-location-pin { display:grid; place-items:center; flex:none; width:36px; height:36px; border-radius:10px; color:var(--brand-text); background:#eef7f8; }
      .branch-location-name { display:grid; gap:2px; }
      .branch-location-name small { color:var(--muted-foreground); font-size:.78rem; font-weight:400; }
      .branch-location-review { display:inline-flex; align-items:center; min-height:36px; margin-inline-start:45px; color:var(--brand-text); font-size:.82rem; text-decoration:none; }
      .branch-location-review span { white-space:nowrap; border-bottom:1px solid currentColor; }
      .branch-location-tools { display:flex; align-items:center; flex:none; }
      .branch-location-tool { display:grid; place-items:center; width:44px; height:44px; padding:0; border:0; border-radius:9px; background:transparent; color:var(--brand-text); }
      .branch-location-tool:hover { background:#eef7f8; }
      .branch-location-map:focus-visible, .branch-location-tool:focus-visible, .branch-location-review:focus-visible { outline:2px solid var(--brand-text); outline-offset:2px; }
      .branch-location-row .location-feedback { display:flex; align-items:center; gap:6px; flex-wrap:wrap; color:var(--primary); margin-block:4px 10px; font-size:.875rem; }
      .branch-location-row .location-feedback input { width:100%; min-width:0; border:1px solid var(--border); border-radius:8px; padding:8px; }
    `}</style>
    </section>
  );
}
