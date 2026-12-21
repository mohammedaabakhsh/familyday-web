import { useRef, type Touch } from "react";
import { ChevronRight, ChevronLeft, Heart } from "lucide-react";
import { stays, stayKey, type Stay } from "./stays";
import CabinDetails from "./cabin-details";
import { formatNumber as n } from "../format";

type Props = {
  unit: Stay;
  gallery: number;
  onGallery: (index: number) => void;
  favorite: boolean;
  onFavorite: () => void;
  checkoutLabel?: string;
  onPolicy: () => void;
  openSelection: (key: string) => void;
  nextLabel: string;
  onNext: () => void;
};
export function StayDetailView({
  unit,
  gallery,
  onGallery,
  favorite,
  onFavorite,
  checkoutLabel,
  onPolicy,
  openSelection,
  nextLabel,
  onNext,
}: Props) {
  const touch = useRef<Touch | null>(null);
  const { images, imageLabels } = unit;
  const siblings = stays.filter((stay) => stay.property === unit.property);
  const index = siblings.findIndex((stay) => stay.id === unit.id);
  const section = unit.property === "stay";
  const previous = siblings[index - 1];
  const next = siblings[index + 1];
  function moveGallery(step: number) {
    onGallery(Math.max(0, Math.min(images.length - 1, gallery + step)));
  }
  return (
    <div className="detail-layout">
      <div className="gallery-block">
        <div
          className="hero-gallery"
          onTouchStart={(e) => {
            touch.current = e.touches.length === 1 ? e.touches[0] : null;
          }}
          onTouchCancel={() => {
            touch.current = null;
          }}
          onTouchEnd={(e) => {
            const start = touch.current;
            touch.current = null;
            if (!start || !e.changedTouches[0]) return;
            const { clientX, clientY } = e.changedTouches[0];
            const delta = clientX - start.clientX;
            if (Math.abs(delta) > 45 && Math.abs(delta) > Math.abs(clientY - start.clientY))
              moveGallery(delta > 0 ? 1 : -1);
          }}
        >
          <div className="gallery-photo">
            <img src={images[gallery] ?? images[0]} alt={imageLabels[gallery] || unit.name} />
          </div>
          <button
            className="gallery-nav previous"
            disabled={gallery === 0}
            onClick={() => moveGallery(-1)}
            aria-label="الصورة السابقة"
          >
            <ChevronRight />
          </button>
          <button
            className="gallery-nav next"
            disabled={gallery === images.length - 1}
            onClick={() => moveGallery(1)}
            aria-label="الصورة التالية"
          >
            <ChevronLeft />
          </button>
          <span className="gallery-count" aria-live="polite">
            {n(gallery + 1)} / {n(images.length)}
          </span>
          <button
            className="favorite-button"
            aria-label={favorite ? "إزالة الإقامة من المفضلة" : "حفظ الإقامة في المفضلة"}
            aria-pressed={favorite}
            onClick={onFavorite}
          >
            <Heart fill={favorite ? "currentColor" : "none"} />
          </button>
        </div>
        <div className="sticky-action resort-sticky-action">
          <button className="primary" onClick={onNext}>
            {nextLabel}
          </button>
        </div>
      </div>
      <div className="specifications">
        <CabinDetails key={unit.id} cabin={unit} checkoutLabel={checkoutLabel} onPolicy={onPolicy} />
        {(previous || next) && (
          <nav className="cabin-neighbors" aria-label={section ? "التنقل بين القسمين" : "التنقل بين الأكواخ"}>
            {previous && (
              <button className="secondary" onClick={() => openSelection(stayKey(previous))}>
                <ChevronRight size={18} />
                <span>
                  {section ? "القسم السابق" : "الكوخ السابق"}
                  <small>{previous.name}</small>
                </span>
              </button>
            )}
            {next && (
              <button className="secondary" onClick={() => openSelection(stayKey(next))}>
                <span>
                  {section ? "القسم التالي" : "الكوخ التالي"}
                  <small>{next.name}</small>
                </span>
                <ChevronLeft size={18} />
              </button>
            )}
          </nav>
        )}
      </div>
    </div>
  );
}
