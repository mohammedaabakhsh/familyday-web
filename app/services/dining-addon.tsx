"use client";

import { useState } from "react";
import { ChevronLeft } from "lucide-react";
import { AddonOption, AddonPhoto, GuestCountPicker } from "./addon-item";
import { availableCapacities, servicePhotos, type BookingAddon } from "./booking-addons";

type Props = { options: BookingAddon[]; selectedId?: string; onChoose: (addon: BookingAddon) => void };

export default function DiningAddon({ options, selectedId, onChoose }: Props) {
  const chosen = options.find((item) => item.id === selectedId);
  const capacities = availableCapacities(options);
  const [people, setPeople] = useState(chosen?.capacity ?? capacities[0]);
  const setups = options.filter((item) => item.capacity === people);
  const details = setups.find((item) => item.details.length)?.details;
  return (
    <div className="dining-picker">
      <AddonPhoto title="طاولة الطعام" {...servicePhotos.dining} />
      <GuestCountPicker
        kind="dining"
        capacities={capacities}
        chosen={chosen}
        people={people}
        onChange={setPeople}
      />
      <fieldset className="dining-setup">
        <legend>تجهيز الطاولة</legend>
        <div className="extra-variants">
          {setups.map((item) => (
            <AddonOption
              key={item.id}
              addon={item}
              title={item.variantLabel ?? item.title}
              description={item.description}
              selected={item.id === selectedId}
              onChoose={onChoose}
            />
          ))}
        </div>
      </fieldset>
      {details && (
        <details className="extra-details">
          <summary>
            ماذا يشمل التنسيق؟
            <ChevronLeft size={18} />
          </summary>
          <ul>
            {details.map((detail) => (
              <li key={detail}>{detail}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
