"use client";

import { useRef } from "react";
import {
  Armchair,
  ArrowUpRight,
  Coffee,
  Dice5,
  Flower2,
  Projector,
  ShoppingBasket,
  Utensils,
  UtensilsCrossed,
  Waves,
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import AddonItem from "./addon-item";
import LeisureAddon from "./leisure-addon";
import DiningAddon from "./dining-addon";
import SeatingAddons from "./seating-addons";
import { addonQuantity, changeAddon, type AddonSelection } from "./addon-selection";
import type { BookingAddon } from "./booking-addons";
import type { Property } from "./property-catalog";

const essentials = {
  id: "essentials",
  title: "الطلبات الإضافية",
  icon: ShoppingBasket,
  hint: "مستلزمات وخدمات لراحتك أثناء الإقامة",
} as const;

const resortGroups = [
  { id: "hospitality", title: "باقات الضيافة", icon: Coffee, hint: "السعودية، الاسترخاء، العائلية" },
  { id: "decor", title: "تنسيقات المناسبات", icon: Flower2, hint: "صور الباقات وتفاصيل التجهيز" },
  { id: "dining", title: "تجهيز طاولة الطعام", icon: UtensilsCrossed, hint: "عدد الضيوف وتجهيز الطاولة" },
  { id: "seating", title: "الجلسات الخارجية", icon: Armchair, hint: "اختر الجلسة وعدد الأشخاص" },
  { id: "cinema", title: "السينما", icon: Projector, hint: "اختر وقت جلسة السينما" },
  { id: "water", title: "الألعاب المائية", icon: Waves, hint: "ألعاب للكبار والأطفال" },
  { id: "games", title: "الألعاب الترفيهية", icon: Dice5, hint: "بوكس الألعاب أو طاولة مع البوكس" },
  essentials,
  { id: "restaurant", title: "المطعم", icon: Utensils, hint: "اطلب وجبتك من داخل كوخك" },
] as const;

function RestaurantInfo() {
  return (
    <>
      <p className="extras-hint">
        بعد تأكيد حجزك، سيصلك رابط خدمات الإقامة، ويمكنك من خلاله طلب وجباتك ومشروباتك أثناء إقامتك.
      </p>
      <a
        className="secondary"
        href="https://familydaystay.com/guest-services/"
        target="_blank"
        rel="noopener noreferrer"
        title="يفتح في تبويب جديد"
      >
        استعرض خدمات الإقامة
        <ArrowUpRight size={18} aria-hidden="true" />
      </a>
    </>
  );
}

export default function BookingExtras({
  venue,
  catalog,
  selected,
  covered,
  selection,
  onChange,
}: {
  venue: Property;
  catalog: BookingAddon[];
  selected: BookingAddon[];
  covered: Record<string, number>;
  selection: AddonSelection;
  onChange: (next: AddonSelection) => void;
}) {
  const isResort = venue.id === "resort";
  const groups = isResort ? resortGroups : [essentials];
  const lastGroup = groups[groups.length - 1];
  const lastGroupRef = useRef<HTMLDivElement>(null);
  const choose = (item: BookingAddon) =>
    onChange(changeAddon(selection, item, selection.ids.includes(item.id) ? 0 : 1));

  function itemRow(item: BookingAddon) {
    const count = selection.ids.includes(item.id) ? addonQuantity(item, selection.quantities) : 0;
    return (
      <AddonItem
        key={item.id}
        addon={item}
        count={count}
        covered={covered[item.id] ?? 0}
        onCount={(value) => onChange(changeAddon(selection, item, value))}
      />
    );
  }

  const accordion = (
    <Accordion
      type="single"
      collapsible
      className="addon-groups"
      onValueChange={(value) => {
        if (value !== lastGroup.id) return;
        // Keep the last section visible above the fixed checkout button.
        requestAnimationFrame(() => {
          lastGroupRef.current?.scrollIntoView({
            block: "nearest",
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
          });
        });
      }}
    >
      {groups.map((group) => {
        const items = catalog.filter((item) => item.group === group.id);
        const chosen = selected.filter((item) => item.group === group.id);

        return (
          <AccordionItem key={group.id} value={group.id} ref={group === lastGroup ? lastGroupRef : undefined}>
            <AccordionTrigger className="extras-trigger">
              <span className="extras-heading">
                <group.icon size={23} />
                <span>
                  <strong>{group.title}</strong>
                  <small>
                    {chosen.length
                      ? chosen
                          .map((item) => {
                            const quantity = addonQuantity(item, selection.quantities);
                            return quantity > 1 ? item.title + " × " + quantity : item.title;
                          })
                          .join(" · ")
                      : group.hint}
                  </small>
                </span>
              </span>
            </AccordionTrigger>
            <AccordionContent>
              {group.id === "restaurant" ? (
                <RestaurantInfo />
              ) : group.id === "seating" ? (
                <SeatingAddons items={items} selected={selection.ids} onChoose={choose} />
              ) : group.id === "dining" ? (
                <DiningAddon options={items} selectedId={chosen[0]?.id} onChoose={choose} />
              ) : group.id === "cinema" || group.id === "games" ? (
                <LeisureAddon
                  group={group.id}
                  options={items}
                  selectedId={chosen[0]?.id}
                  included={covered}
                  onChoose={choose}
                />
              ) : (
                <>
                  {group.id === "decor" && <p className="extras-hint">اختر تنسيقًا واحدًا للكوخ</p>}
                  {group.id === "hospitality" && (
                    <p className="extras-hint">يمكنك الجمع بين باقات الضيافة وتحديد عدد كل باقة</p>
                  )}
                  {group.id === "water" && selected.some((item) => item.includesWaterGames) && (
                    <p className="extras-hint">
                      باقتك تشمل ألعابًا مائية. اختر هذه الإضافة إذا رغبت في ألعاب أخرى.
                    </p>
                  )}
                  {items.map(itemRow)}
                </>
              )}
            </AccordionContent>
          </AccordionItem>
        );
      })}
    </Accordion>
  );

  if (isResort) return accordion;

  return (
    <section className="addon-card" aria-label={"إضافات " + venue.shortName}>
      {catalog.filter((item) => item.group !== "essentials").map(itemRow)}
      {accordion}
    </section>
  );
}
