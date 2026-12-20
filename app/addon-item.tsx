"use client";

import { formatAddonPrice, formatNumber } from "./format";
import { useId, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import { Collapsible } from "radix-ui";
import { MAX_ADDON_QUANTITY } from "./addon-selection";
import type { BookingAddon } from "./booking-addons";

type OptionProps = {
  addon: BookingAddon;
  title: string;
  selected: boolean;
  onChoose: (addon: BookingAddon) => void;
  description?: string;
  included?: boolean;
};

export function AddonOption({ addon, title, selected, onChoose, description, included }: OptionProps) {
  const priceId = useId();
  const price = included ? "مشمول في باقتك" : formatAddonPrice(addon.price);
  return (
    <button
      type="button"
      className={selected ? "selected" : ""}
      aria-pressed={selected}
      aria-label={(selected ? "إزالة " : "إضافة ") + addon.title}
      aria-describedby={priceId}
      onClick={() => onChoose(addon)}
    >
      <strong>{title}</strong>
      {description && <small>{description}</small>}
      <span id={priceId}>{price}</span>
      <span className="option-action">{selected ? "إزالة" : "إضافة"}</span>
    </button>
  );
}

type AddonPhotoProps = { title: string; src: string; width: number; height: number };

export function AddonPhoto({ title, src, width, height }: AddonPhotoProps) {
  const [open, setOpen] = useState(false);
  return (
    <Collapsible.Root open={open} onOpenChange={setOpen}>
      <Collapsible.Trigger className="addon-photo-toggle">
        {open ? "إخفاء" : "عرض"} صورة {title}
        <ChevronDown size={16} aria-hidden="true" className="transition-transform" />
      </Collapsible.Trigger>
      <Collapsible.Content className="overflow-hidden data-[state=open]:animate-collapsible-down data-[state=closed]:animate-collapsible-up">
        <img className="guide-section-photo" src={src} alt={title} width={width} height={height} />
      </Collapsible.Content>
    </Collapsible.Root>
  );
}

export function PackagePhotos({ photos, title }: { photos: string[]; title: string }) {
  const [index, setIndex] = useState(0);
  return (
    <figure className="package-photos">
      <img src={photos[index]} alt={title + "، الصورة " + formatNumber(index + 1)} loading="lazy" />
      <figcaption>
        <button
          type="button"
          aria-label={"الصورة السابقة من " + title}
          disabled={index === 0}
          onClick={() => setIndex(index - 1)}
        >
          <ChevronRight size={18} />
        </button>
        <span aria-live="polite">
          <bdi dir="ltr">
            {formatNumber(index + 1)} / {formatNumber(photos.length)}
          </bdi>
        </span>
        <button
          type="button"
          aria-label={"الصورة التالية من " + title}
          disabled={index === photos.length - 1}
          onClick={() => setIndex(index + 1)}
        >
          <ChevronLeft size={18} />
        </button>
      </figcaption>
    </figure>
  );
}

type Props = {
  addon: BookingAddon;
  count: number;
  covered: number;
  onCount: (count: number) => void;
};

export default function AddonItem({ addon, count, covered, onCount }: Props) {
  const [expanded, setExpanded] = useState(false);
  const isPackage = addon.group === "hospitality" || addon.group === "decor";
  const hasPhotos = Boolean(addon.photos?.length);
  const detailsLabel =
    addon.detailsLabel ?? (hasPhotos ? "الصور وتفاصيل الباقة" : isPackage ? "تفاصيل الباقة" : "التفاصيل");
  const addLabel = covered ? "إضافة كمية أخرى" : "إضافة";
  return (
    <article className={"extra-row service-item" + (count ? " chosen" : "")} aria-label={addon.title}>
      <div className="extra-row-main">
        <div className="service-item-title">
          <div>
            <strong>{addon.title}</strong>
            {addon.description && <small>{addon.description}</small>}
            <small className="extra-price">
              {formatAddonPrice(addon.price)}
              {isPackage && " للباقة"}
            </small>
          </div>
        </div>
        <button
          type="button"
          className={count ? "extra-add selected" : "extra-add"}
          aria-pressed={count > 0}
          aria-label={count ? "إزالة " + addon.title : addLabel + " · " + addon.title}
          onClick={() => onCount(count ? 0 : 1)}
        >
          {count ? "إزالة" : addLabel}
        </button>
      </div>
      {covered > 0 && (
        <small className="included-label covered-count">ضمن الباقات المختارة × {formatNumber(covered)}</small>
      )}
      {count > 0 && addon.quantity && (
        <div className="extra-quantity service-counter">
          <span>{covered ? "الكمية الإضافية" : isPackage ? "عدد الباقات" : "الكمية"}</span>
          <button type="button" aria-label={"تقليل كمية " + addon.title} onClick={() => onCount(count - 1)}>
            <Minus size={15} />
          </button>
          <output aria-label={"كمية " + addon.title}>{formatNumber(count)}</output>
          <button
            type="button"
            aria-label={"زيادة كمية " + addon.title}
            disabled={count >= MAX_ADDON_QUANTITY}
            onClick={() => onCount(count + 1)}
          >
            <Plus size={15} />
          </button>
          {count > 1 && addon.price !== undefined && (
            <strong className="line-amount">{formatNumber(count * addon.price)} ر.س</strong>
          )}
        </div>
      )}
      {(addon.details.length > 0 || hasPhotos || addon.note) && (
        <details
          name={"addon-details-" + addon.group}
          className="extra-details"
          onToggle={(event) => setExpanded(event.currentTarget.open)}
        >
          <summary aria-label={detailsLabel + " · " + addon.title}>
            {detailsLabel}
            <ChevronLeft size={18} />
          </summary>
          {expanded && hasPhotos && <PackagePhotos photos={addon.photos!} title={addon.title} />}
          {addon.details.length > 0 && (
            <ul>
              {addon.details.map((detail) => (
                <li key={detail}>{detail}</li>
              ))}
            </ul>
          )}
          {addon.note && <p className="package-note">{addon.note}</p>}
        </details>
      )}
    </article>
  );
}
