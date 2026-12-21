"use client";

import { AddonOption, AddonPhoto } from "./addon-item";
import { servicePhotos, serviceTitles, type BookingAddon } from "./booking-addons";
import serviceCatalog from "./resort-service-catalog.json";
import guide from "./guest-service-guide.json";

type Props = {
  group: "cinema" | "games";
  options: BookingAddon[];
  selectedId?: string;
  included: Record<string, number>;
  onChoose: (item: BookingAddon) => void;
};

export default function LeisureAddon({ group, options, selectedId, included, onChoose }: Props) {
  const { cinema } = serviceCatalog.leisure;
  const isCinema = group === "cinema";
  const service = serviceCatalog.leisure[group];
  return (
    <fieldset className="extra-row addon-option-group" aria-label={serviceTitles[group]}>
      <AddonPhoto title={isCinema ? cinema.title : "طاولة الألعاب"} {...servicePhotos[group]} />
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
      <div className="extra-variants">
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
      {!isCinema && <p className="package-note">{guide.notes.games}</p>}
    </fieldset>
  );
}
