"use client";

import { AddonOption } from "./addon-item";
import type { BookingAddon } from "./booking-addons";
import serviceCatalog from "./resort-service-catalog.json";

type Props = {
  options: BookingAddon[];
  selectedId?: string;
  included: Record<string, number>;
  onChoose: (item: BookingAddon) => void;
};

export default function CinemaAddon({ options, selectedId, included, onChoose }: Props) {
  const { cinema } = serviceCatalog.leisure;
  return (
    <fieldset className="extra-row addon-option-group">
      <legend>جلسة السينما</legend>
      <img className="guide-section-photo" src={cinema.image} alt="جلسة السينما" loading="lazy" />
      <p className="extras-hint">مدة الجلسة {cinema.duration} في المساحة الخاصة بالكوخ</p>
      <ul className="guide-bullets">
        {cinema.contents.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <div className="extra-variants immediate-options">
        {options.map((item) => (
          <AddonOption
            key={item.id}
            addon={item}
            title={item.variantLabel ?? item.title}
            included={Boolean(included[item.id])}
            selected={selectedId === item.id}
            onChoose={onChoose}
          />
        ))}
      </div>
    </fieldset>
  );
}
