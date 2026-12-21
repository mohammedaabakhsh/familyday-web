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
    </section>
  );
}
