"use client";

import { useRef } from "react";
import {
  Armchair,
  ArrowUpRight,
  Coffee,
  Dice5,
  Flower2,
  type LucideIcon,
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
import {
  essentialsHint,
  resortGamesHint,
  serviceTitles,
  sharedHospitality,
  staySlide,
  type BookingAddon,
} from "./booking-addons";
import type { Property } from "../stays/property-catalog";

type ExtraGroup = {
  id: BookingAddon["group"] | "restaurant";
  title: string;
  icon: LucideIcon;
  hint: string;
};

const hospitality: ExtraGroup = {
  id: "hospitality",
  title: serviceTitles.singleHospitality,
  icon: Coffee,
  hint: sharedHospitality.title,
};
const water: ExtraGroup = {
  id: "water",
  title: serviceTitles.water,
  icon: Waves,
  hint: "ألعاب للكبار والأطفال",
};
const essentials: ExtraGroup = {
  id: "essentials",
  title: serviceTitles.essentials,
  icon: ShoppingBasket,
  hint: essentialsHint,
};

const groupsByVenue: Record<string, ExtraGroup[]> = {
  resort: [
    {
      id: "hospitality",
      title: serviceTitles.hospitality,
      icon: Coffee,
      hint: "السعودية، الاسترخاء، العائلية",
    },
    { id: "decor", title: serviceTitles.decor, icon: Flower2, hint: "صور الباقات وتفاصيل التجهيز" },
    { id: "dining", title: serviceTitles.dining, icon: UtensilsCrossed, hint: "عدد الضيوف وتجهيز الطاولة" },
    { id: "seating", title: serviceTitles.seating, icon: Armchair, hint: "اختر الجلسة وعدد الأشخاص" },
    { id: "cinema", title: serviceTitles.cinema, icon: Projector, hint: "اختر وقت جلسة السينما" },
    water,
    { id: "games", title: serviceTitles.games, icon: Dice5, hint: resortGamesHint },
    essentials,
    { id: "restaurant", title: serviceTitles.restaurant, icon: Utensils, hint: "اطلب وجبتك من داخل كوخك" },
  ],
  stay: [
    hospitality,
    { id: "water", title: staySlide.title, icon: Waves, hint: "إضافة ترفيهية للاستراحة" },
    essentials,
  ],
  chalet: [
    hospitality,
    water,
    { id: "games", title: serviceTitles.games, icon: Dice5, hint: "ألعاب للعائلة والأصدقاء" },
    essentials,
  ],
};

function RestaurantInfo() {
  return (
    <>
      <p className="extras-hint">سيصلك خلال إقامتك رابط لطلب وجباتك ومشروباتك من داخل كوخك.</p>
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
  granted,
  selection,
  onChange,
}: {
  venue: Property;
  catalog: BookingAddon[];
  selected: BookingAddon[];
  covered: Record<string, number>;
  granted: BookingAddon[];
  selection: AddonSelection;
  onChange: (next: AddonSelection) => void;
}) {
  const groups = groupsByVenue[venue.id].filter(
    (group) => group.id === "restaurant" || catalog.some((item) => item.group === group.id),
  );
  const lastGroup = groups[groups.length - 1];
  const lastGroupRef = useRef<HTMLDivElement>(null);
  const choose = (item: BookingAddon) =>
    onChange(changeAddon(selection, item, selection.ids.includes(item.id) ? 0 : 1, granted));

  function itemRow(item: BookingAddon) {
    const count = selection.ids.includes(item.id) ? addonQuantity(item, selection.quantities) : 0;
    return (
      <AddonItem
        key={item.id}
        addon={item}
        count={count}
        covered={covered[item.id] ?? 0}
        gifted={granted.some((gift) => gift.id === item.id)}
        onCount={(value) => onChange(changeAddon(selection, item, value, granted))}
      />
    );
  }

  function groupHint(group: ExtraGroup, chosen: BookingAddon[]) {
    if (!chosen.length) {
      if (group.id === "seating" && granted.some((item) => item.variantGroup === "outdoor"))
        return "الجلسة مشمولة في العرض · أضف كيك وعصير";
      const discounted = catalog.find((item) => item.group === group.id && item.originalPrice !== undefined);
      return discounted ? "سعر خاص مع العرض" : group.hint;
    }
    return chosen
      .map((item) => {
        const quantity = addonQuantity(item, selection.quantities);
        if (quantity > 1) return item.title + " × " + quantity;
        if (item.title === group.title) return "تمت الإضافة";
        return item.title === group.hint ? "تمت إضافة " + item.title : item.title;
      })
      .join(" · ");
  }

  function groupContent(id: ExtraGroup["id"], items: BookingAddon[], chosen: BookingAddon[]) {
    if (id === "restaurant") return <RestaurantInfo />;
    if (id === "seating" && items.some((item) => item.variantGroup === "outdoor"))
      return <SeatingAddons items={items} selected={selection.ids} onChoose={choose} />;
    if (id === "dining") return <DiningAddon options={items} selectedId={chosen[0]?.id} onChoose={choose} />;
    if (id === "cinema" || (id === "games" && venue.id === "resort")) {
      return (
        <LeisureAddon
          group={id}
          options={items}
          selectedId={chosen[0]?.id}
          included={covered}
          onChoose={choose}
        />
      );
    }

    return (
      <>
        {id === "decor" && <p className="extras-hint">اختر تنسيقًا واحدًا للكوخ</p>}
        {id === "hospitality" && items.length > 1 && (
          <p className="extras-hint">يمكنك الجمع بين باقات الضيافة وتحديد عدد كل باقة</p>
        )}
        {id === "water" && [...selected, ...granted].some((item) => item.includesWaterGames) && (
          <p className="extras-hint">باقتك تشمل ألعابًا مائية. اختر هذه الإضافة إذا رغبت في ألعاب أخرى.</p>
        )}
        {items.map(itemRow)}
      </>
    );
  }

  return (
    <Accordion
      role="group"
      type="single"
      collapsible
      aria-label={"إضافات " + venue.shortName}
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
                <group.icon size={23} aria-hidden="true" />
                <span>
                  <strong>{group.title}</strong>
                  <small>{groupHint(group, chosen)}</small>
                </span>
              </span>
            </AccordionTrigger>
            <AccordionContent>{groupContent(group.id, items, chosen)}</AccordionContent>
          </AccordionItem>
        );
      })}
    </Accordion>
  );
}
