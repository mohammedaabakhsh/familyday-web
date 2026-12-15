"use client";

import { formatNumber } from "./format";
import { useState } from "react";
import { Check } from "lucide-react";
import type { BookingAddon } from "./booking-addons";

type Props = {
  items: BookingAddon[];
  selected: string[];
  onChoose: (item: BookingAddon) => void;
};

export default function SeatingAddons({ items, selected, onChoose }: Props) {
  const seats = items.filter((item) => item.variantGroup === "outdoor");
  const capacities = [...new Set(seats.map((item) => item.capacity!))].sort((a, b) => a - b);
  const chosen = seats.find((item) => selected.includes(item.id));
  const [people, setPeople] = useState(chosen?.capacity ?? capacities[0]);
  const cake = items.find((item) => item.id === "seating-cake")!;
  const withCake = selected.includes(cake.id);

  return (
    <div className="seating-picker">
      <fieldset className="seating-count">
        <legend>كم شخص؟</legend>
        <div>
          {capacities.map((count) => (
            <button
              type="button"
              key={count}
              aria-pressed={people === count}
              className={people === count ? "active" : ""}
              onClick={() => setPeople(count)}
            >
              {count === 2 ? "شخصين" : count > 10 ? `${count} شخصًا` : `${count} أشخاص`}
            </button>
          ))}
        </div>
      </fieldset>
      {chosen && chosen.capacity !== people && (
        <div className="seating-current" role="status">
          <span>اختيارك الحالي · {chosen.title}</span>
          <button type="button" className="text-button" onClick={() => setPeople(chosen.capacity!)}>
            عرض اختياري
          </button>
        </div>
      )}
      <div className="seating-options">
        {seats
          .filter((item) => item.capacity === people)
          .map((option) => {
            const active = chosen?.id === option.id;
            const [title, capacity] = option.title.split(" · ");
            return (
              <article className={"seating-option" + (active ? " chosen" : "")} key={option.id}>
                <div className="seating-photo">
                  <img src={option.image} alt={option.title} loading="lazy" />
                  {active && (
                    <span>
                      <Check size={15} />
                      مختارة
                    </span>
                  )}
                </div>
                <div className="seating-copy">
                  <h3>{title}</h3>
                  <span className="seating-capacity-line">{capacity}</span>
                  <p>{option.description}</p>
                  <div className="seating-option-bottom">
                    <strong>
                      {formatNumber(option.price!)} <small>ر.س</small>
                    </strong>
                    <button
                      type="button"
                      className={"extra-add" + (active ? " selected" : "")}
                      aria-label={(active ? "إزالة الجلسة · " : "إضافة الجلسة · ") + option.title}
                      aria-pressed={active}
                      onClick={() => onChoose(option)}
                    >
                      {active ? "إزالة الجلسة" : "إضافة الجلسة"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
      </div>
      {chosen && (
        <div className="seating-selected">
          <div className="seating-cake">
            <span>
              <small className="seating-optional-label">اختياري</small>
              <strong>{cake.title}</strong>
              <small>{formatNumber(cake.price!)} ر.س</small>
            </span>
            <button
              type="button"
              className={"extra-add" + (withCake ? " selected" : "")}
              aria-label={(withCake ? "إزالة " : "إضافة ") + cake.title}
              aria-pressed={withCake}
              onClick={() => onChoose(cake)}
            >
              {withCake ? "إزالة" : "إضافة"}
            </button>
          </div>
          <div className="seating-total" aria-live="polite">
            <span>إجمالي الجلسة{withCake ? " مع الإضافة" : ""}</span>
            <strong>{formatNumber(chosen.price! + (withCake ? cake.price! : 0))} ر.س</strong>
          </div>
        </div>
      )}
    </div>
  );
}
