"use client";

import { formatAddonPrice, formatNumber } from "../format";
import { useId, useState } from "react";
import { Check, ChevronDown, ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import { Collapsible } from "radix-ui";
import { MAX_ADDON_QUANTITY } from "./addon-selection";
import { guestCount, servicePhotos, staySlide, type BookingAddon, type ServicePhoto } from "./booking-addons";

export function ServicePrice({ amount, original }: { amount: number | undefined; original?: number }) {
  const label = formatAddonPrice(amount);
  if (amount === undefined) return label;
  return (
    <>
      {original !== undefined && <del className="service-original-price">{formatAddonPrice(original)}</del>}
      <span className="service-price">{label}</span>
    </>
  );
}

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
      <span id={priceId} className="option-price">
        {included ? "مشمول في باقتك" : <ServicePrice amount={addon.price} original={addon.originalPrice} />}
      </span>
      <span className="option-action">{selected ? "إزالة" : "إضافة"}</span>
    </button>
  );
}

type CapacityProps = {
  kind: "dining" | "seating";
  capacities: number[];
  chosen?: BookingAddon;
  people: number;
  onChange: (count: number) => void;
};

// Browsing another capacity must not replace an existing booking selection.
export function GuestCountPicker({ kind, capacities, chosen, people, onChange }: CapacityProps) {
  const seating = kind === "seating";
  const selectedCapacity = chosen?.capacity;
  return (
    <>
      <fieldset className={seating ? "seating-count" : "dining-count"}>
        <legend>{seating ? "كم شخص؟" : "عدد الضيوف"}</legend>
        <div>
          {capacities.map((count) => (
            <button
              key={count}
              type="button"
              aria-pressed={people === count}
              className={people === count ? (seating ? "active" : "selected") : ""}
              onClick={() => onChange(count)}
            >
              {seating ? guestCount(count) : count}
            </button>
          ))}
        </div>
      </fieldset>
      {chosen && selectedCapacity !== undefined && selectedCapacity !== people && (
        <div className="seating-current" role="status">
          <span>
            {seating ? "اختيارك الحالي" : "المضاف للحجز"} · {chosen.title}
          </span>
          <button type="button" className="text-button" onClick={() => onChange(selectedCapacity)}>
            عرض اختياري
          </button>
        </div>
      )}
    </>
  );
}

function revealAddonPhoto(element: HTMLElement, behavior: ScrollBehavior) {
  const target = element.closest(".service-item") ?? element;
  target.scrollIntoView({ block: "nearest", behavior });
}

export function AddonPhoto({ title, src, width, height }: ServicePhoto & { title: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Collapsible.Root open={open} onOpenChange={setOpen}>
      <Collapsible.Trigger className="addon-photo-toggle">
        {open ? "إخفاء" : "عرض"} صورة {title}
        <ChevronDown size={16} aria-hidden="true" className="transition-transform" />
      </Collapsible.Trigger>
      <Collapsible.Content
        onAnimationEnd={(event) => {
          if (open) revealAddonPhoto(event.currentTarget, "smooth");
        }}
        className="overflow-hidden data-[state=open]:animate-collapsible-down data-[state=closed]:animate-collapsible-up"
      >
        <img
          className="guide-section-photo"
          src={src}
          alt={title}
          width={width}
          height={height}
          onLoad={(event) => {
            if (open && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
              revealAddonPhoto(event.currentTarget, "auto");
            }
          }}
        />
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

function packageCoverage(addon: BookingAddon, count: number, gifted: boolean) {
  if (!count) return;
  function units(one: string, two: string, few: string, many: string) {
    if (count === 1) return one;
    if (count === 2) return two;
    return formatNumber(count) + " " + (count <= 10 ? few : many);
  }

  if (addon.group === "hospitality") {
    const amount = units("باقة واحدة", "باقتان", "باقات", "باقة");
    return { label: amount + " ضمن هدايا العرض", rate: "لكل باقة إضافية" };
  }
  const source = gifted ? "حجزك" : "باقتك";
  const includes = gifted ? "حجزك يشمل " : "باقتك تشمل ";
  switch (addon.id) {
    case "stay-towels":
    case "chalet-towels":
    case "towels": {
      const people = units("شخص واحد", "شخصين", "أشخاص", "شخصًا");
      return { label: `مشمول في ${source} ` + (count > 2 ? "لـ" : "ل") + people, rate: "لكل شخص إضافي" };
    }
    case "incense":
    case "chalet-incense":
      return {
        label: `مشمول في ${source} ` + units("مرة واحدة", "مرتين", "مرات", "مرة"),
        rate: "لكل مرة إضافية",
      };
    case "stay-bath-kit":
    case "chalet-bath-kit":
    case "bath-kit":
      return {
        label: includes + units("مجموعة واحدة", "مجموعتين", "مجموعات", "مجموعة"),
        rate: "لكل مجموعة إضافية",
      };
    case "ice-box":
      return {
        label: includes + units("حافظة واحدة", "حافظتين", "حافظات", "حافظة"),
        rate: "لكل حافظة إضافية",
      };
    default:
      return { label: `الكمية المشمولة في ${source} ` + formatNumber(count), rate: "لكل وحدة إضافية" };
  }
}

type Props = {
  addon: BookingAddon;
  count: number;
  covered: number;
  gifted: boolean;
  onCount: (count: number) => void;
};

export default function AddonItem({ addon, count, covered, gifted, onCount }: Props) {
  const [expanded, setExpanded] = useState(false);
  const priceId = useId();
  const coverage = packageCoverage(addon, covered, gifted);
  const isSlide = addon.id === staySlide.id;
  const isPackage = addon.group === "hospitality" || addon.group === "decor";
  const hasPhotos = Boolean(addon.photos?.length);
  const detailsLabel =
    addon.detailsLabel ?? (hasPhotos ? "الصور وتفاصيل الباقة" : isPackage ? "تفاصيل الباقة" : "التفاصيل");
  const addLabel = covered ? "إضافة كمية أخرى" : "إضافة";
  return (
    <article className="extra-row service-item" aria-label={addon.title}>
      {addon.image && (
        <AddonPhoto
          title={isSlide ? "الزحليقة" : addon.title}
          {...(isSlide ? servicePhotos.slide : { src: addon.image })}
        />
      )}
      <div className="extra-row-main">
        <div>
          {!isSlide && <strong>{addon.title}</strong>}
          {addon.description && <small>{addon.description}</small>}
          <div id={priceId}>
            {coverage && (
              <small className="included-label">
                <Check size={16} aria-hidden="true" />
                {coverage.label}
              </small>
            )}
            <small className="extra-price">
              <ServicePrice amount={addon.price} original={addon.originalPrice} />
              {coverage ? " " + coverage.rate : isPackage && " للباقة"}
            </small>
          </div>
        </div>
        <button
          type="button"
          className={count ? "extra-add selected" : "extra-add"}
          aria-pressed={count > 0}
          aria-label={count ? "إزالة " + addon.title : addLabel + " · " + addon.title}
          aria-describedby={priceId}
          onClick={() => onCount(count ? 0 : 1)}
        >
          {count ? "إزالة" : addLabel}
        </button>
      </div>
      {count > 0 && addon.quantity && (
        <div className="extra-quantity">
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
          {count > 1 && addon.price !== undefined && <ServicePrice amount={count * addon.price} />}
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
