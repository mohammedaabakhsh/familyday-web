import { useRef, type Touch } from "react";
import { ChevronRight, ChevronLeft, Heart } from "lucide-react";
import { resortCabins, type Stay } from "./stays";
import CabinDetails from "./cabin-details";
import { formatNumber as n } from "./format";

type Props = {
  unit: Stay;
  gallery: number;
  onGallery: (index: number) => void;
  favorite: boolean;
  onFavorite: () => void;
  checkoutLabel?: string;
  onPolicy: () => void;
  openSelection: (key: string) => void;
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
  onNext,
}: Props) {
  const touch = useRef<Touch | null>(null);
  const { images, imageLabels } = unit;
  const index = resortCabins.findIndex((c) => c.id === unit.id);
  const previousCabin = resortCabins[index - 1],
    nextCabin = resortCabins[index + 1];
  function moveGallery(step: number) {
    onGallery(Math.max(0, Math.min(images.length - 1, gallery + step)));
  }
  return (
    <>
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
        </div>
        <div className="specifications">
          <CabinDetails key={unit.id} cabin={unit} checkoutLabel={checkoutLabel} onPolicy={onPolicy} />
          {unit.property === "resort" && (
            <nav className="cabin-neighbors" aria-label="التنقل بين الأكواخ">
              <button
                className="secondary"
                disabled={!previousCabin}
                onClick={() => previousCabin && openSelection(String(previousCabin.id))}
              >
                <ChevronRight size={18} />
                <span>الكوخ السابق{previousCabin && <small>{previousCabin.name}</small>}</span>
              </button>
              <button
                className="secondary"
                disabled={!nextCabin}
                onClick={() => nextCabin && openSelection(String(nextCabin.id))}
              >
                <span>الكوخ التالي{nextCabin && <small>{nextCabin.name}</small>}</span>
                <ChevronLeft size={18} />
              </button>
            </nav>
          )}
        </div>
      </div>
      <div className="sticky-action resort-sticky-action">
        <button className="primary" onClick={onNext}>
          التالي
        </button>
      </div>
    </>
  );
}
