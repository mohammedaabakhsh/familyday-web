"use client";

import { AddonOption, AddonPhoto } from "./addon-item";
import type { BookingAddon } from "./booking-addons";
import serviceCatalog from "./resort-service-catalog.json";

type Props = {
  group: "cinema" | "games";
  options: BookingAddon[];
  selectedId?: string;
  included: Record<string, number>;
  onChoose: (item: BookingAddon) => void;
};

export default function LeisureAddon({ group, options, selectedId, included, onChoose }: Props) {
  const { cinema, games } = serviceCatalog.leisure;
  const isCinema = group === "cinema";
  const service = serviceCatalog.leisure[group];
  const photo = isCinema
    ? { title: "جلسة السينما", width: 1448, height: 1086 }
    : { title: "طاولة الألعاب", width: 2400, height: 2400 };
  return (
    <fieldset
      className="extra-row addon-option-group"
      aria-label={isCinema ? photo.title : "الألعاب الترفيهية"}
    >
      <AddonPhoto src={service.image} {...photo} />
      <p className="extras-hint">
        {isCinema
          ? `مدة الجلسة ${cinema.duration} في المساحة الخاصة بالكوخ`
          : "اختر باقة واحدة. يشمل الخياران الألعاب التالية"}
      </p>
      <ul className="guide-bullets">
        {service.contents.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <div className="extra-variants immediate-options">
        {options.map((item) => (
          <AddonOption
            key={item.id}
            addon={item}
            title={item.variantLabel ?? item.title}
            description={item.description}
            included={Boolean(included[item.id])}
            selected={selectedId === item.id}
            onChoose={onChoose}
          />
        ))}
      </div>
      {!isCinema &&
        games.notes.map((note) => (
          <p key={note} className="package-note">
            {note}
          </p>
        ))}
    </fieldset>
  );
}
