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
  const title = isCinema ? "جلسة السينما" : "الألعاب الترفيهية";
  return (
    <fieldset className="extra-row addon-option-group" aria-label={isCinema ? title : undefined}>
      {isCinema ? (
        <AddonPhoto title={title} src={service.image} width={1448} height={1086} />
      ) : (
        <>
          <legend>{title}</legend>
          <img className="guide-section-photo" src={service.image} alt={title} loading="lazy" />
        </>
      )}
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
