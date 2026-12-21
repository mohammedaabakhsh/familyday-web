"use client";

import { ArrowUpLeft, ChevronLeft, Smartphone, Star, Trees } from "lucide-react";

export function Feedback({ app = false, onInfo }: { app?: boolean; onInfo: (id: string) => void }) {
  return (
    <section className="feedback-panel">
      <div className="feedback-art" aria-hidden="true">
        <svg width="148" height="118" viewBox="0 0 148 118" fill="none">
          <circle cx="74" cy="60" r="55" fill="#edf8f8" />
          <path
            d="M16 32h10m-5-5v10m97 54h10m-5-5v10"
            stroke="#17a4a9"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="31" cy="85" r="3" fill="#e6ad4a" />
          <circle cx="118" cy="22" r="3" fill="#e6ad4a" />
          {app ? (
            <g stroke="currentColor" strokeWidth="5">
              <rect x="47" y="9" width="54" height="100" rx="11" fill="white" />
              <path d="M69 99h10M67 17h14" strokeLinecap="round" />
            </g>
          ) : (
            <path d="M50 46h54a16 16 0 0 1 16 16v13a16 16 0 0 1-16 16h-1v15L82 91H50z" fill="currentColor" />
          )}
          <rect
            x={app ? 24 : 17}
            y={app ? 33 : 21}
            width="100"
            height="49"
            rx="17"
            stroke="white"
            strokeWidth="3"
            fill="#117982"
          />
          {!app && <path d="M36 64v21l24-20" fill="#117982" />}
        </svg>
        <div style={{ top: app ? 47 : 35, left: app ? 38 : 31 }}>
          {[1, 2, 3].map((n) => (
            <Star key={n} size={21} fill="currentColor" />
          ))}
        </div>
      </div>
      <h2>{app ? "ما مدى رضاك عن تطبيقنا؟" : "كيف كانت تجربتك؟"}</h2>
      <p>{app ? "اختر متجر جهازك لمشاركة تقييمك" : "شاركنا رأيك في إقامتك أو في استخدام التطبيق"}</p>
      {app ? (
        <>
          <a
            href="https://apps.apple.com/sa/app/يوم-العائلة/id6475359813?action=write-review"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="store-apple" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="25" height="25" fill="currentColor">
                <path d="M17 1c0 3-2 5-5 5 0-3 2-5 5-5M21 17c-1 3-3 6-5 6-1.5 0-2.3-1-4-1s-2.5 1-4 1C5 23 2 16 2 12c0-4 3-6 6-6 1.5 0 3 1 4 1s3-1 5-1q3 0 4 2c-4 2-4 7 0 9" />
              </svg>
            </span>
            <strong>
              <bdi>App Store</bdi>
              <small>تقييم تطبيق الآيفون</small>
            </strong>
            <ArrowUpLeft />
          </a>
          <a
            href="https://play.google.com/store/apps/details?id=com.familydaysa"
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="store-play" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="26" height="26">
                <path fill="#4285f4" d="M3 2v20l11-10z" />
                <path fill="#34a853" d="M3 2l11 10 3-3z" />
                <path fill="#ea4335" d="M3 22l11-10 3 3z" />
                <path fill="#fbbc04" d="M14 12l3-3 5 3-5 3z" />
              </svg>
            </span>
            <strong>
              <bdi>Google Play</bdi>
              <small>تقييم تطبيق الأندرويد</small>
            </strong>
            <ArrowUpLeft />
          </a>
        </>
      ) : (
        <>
          <button onClick={() => onInfo("reviews")}>
            <span>
              <Trees />
            </span>
            <strong>
              تقييم تجربتك في وجهاتنا<small>المنتجع والاستراحة والشاليه</small>
            </strong>
            <ChevronLeft />
          </button>
          <button onClick={() => onInfo("appRating")}>
            <span>
              <Smartphone />
            </span>
            <strong>
              تقييم التطبيق<small>شاركنا رأيك في سهولة الحجز</small>
            </strong>
            <ChevronLeft />
          </button>
        </>
      )}
    </section>
  );
}
