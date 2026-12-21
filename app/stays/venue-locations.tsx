"use client";

import { useState, type ReactNode } from "react";
import { ChevronLeft, Copy, MapPin, Navigation, Share2, Star } from "lucide-react";
import { shareOrCopy } from "../share";
import { PROPERTIES, type Property } from "./property-catalog";
const REVIEW_LINKS: Partial<Record<string, string>> = {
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

function LocationRow({ place, reviewsOnly }: { place: Property; reviewsOnly: boolean }) {
  const [feedback, setFeedback] = useState<"copied" | "link" | null>(null);
  async function share() {
    setFeedback(null);
    const result = await shareOrCopy(
      { title: place.name, text: place.name + " · " + place.location, url: place.mapUrl },
      place.mapUrl,
    );
    if (result === "copied") setFeedback("copied");
    if (result === "manual") setFeedback("link");
  }
  return (
    <li className="branch-location-row">
      <div className="branch-location-cover">
        {place.locationImage && (
          <img
            src={place.locationImage.src}
            style={{ objectPosition: place.locationImage.position }}
            alt=""
          />
        )}
        <h2>{place.name}</h2>
        <span>
          <MapPin size={16} aria-hidden="true" />
          جدة · {place.branch}
        </span>
      </div>
      {!reviewsOnly && (
        <button
          type="button"
          className="branch-location-tool"
          onClick={share}
          aria-label={"مشاركة موقع " + place.name}
          title="مشاركة الموقع"
        >
          <Share2 size={19} aria-hidden="true" />
        </button>
      )}
      <div className="branch-location-actions">
        {!reviewsOnly && (
          <a
            className="primary branch-location-map"
            href={place.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={"فتح خريطة " + place.name}
          >
            <Navigation size={17} aria-hidden="true" />
            فتح الخريطة
          </a>
        )}
        {REVIEW_LINKS[place.id] && (
          <a
            className="branch-location-review"
            href={REVIEW_LINKS[place.id]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={"قيّم تجربتك في " + place.name + " على Google"}
          >
            <Star size={18} aria-hidden="true" />
            {reviewsOnly ? "قيّم تجربتك على Google" : "قيّم تجربتك"}
          </a>
        )}
      </div>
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

export default function VenueLocations({
  children,
  reviewsOnly = false,
}: {
  children?: ReactNode;
  reviewsOnly?: boolean;
}) {
  return (
    <section className="branch-locations" aria-label={reviewsOnly ? "تقييم وجهاتنا" : "مواقع فروعنا"}>
      <ul className="branch-location-list">
        {PROPERTIES.filter(
          (place) => !place.disabled && (reviewsOnly ? REVIEW_LINKS[place.id] : place.mapUrl),
        ).map((place) => (
          <LocationRow key={place.id} place={place} reviewsOnly={reviewsOnly} />
        ))}
      </ul>
      {children}
    </section>
  );
}
