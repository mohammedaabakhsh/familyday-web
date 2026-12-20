"use client";

import {
  Armchair,
  Coffee,
  Dice5,
  Flower2,
  Projector,
  ShoppingBasket,
  UtensilsCrossed,
  Waves,
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import AddonItem from "./addon-item";
import LeisureAddon from "./leisure-addon";
import DiningAddon from "./dining-addon";
import SeatingAddons from "./seating-addons";
import { addonQuantity, changeAddon, includedUnits, type AddonSelection } from "./addon-selection";
import { getAllowedAddons, type BookingAddon } from "./booking-addons";

const groups = [
  { id: "hospitality", title: "باقات الضيافة", icon: Coffee, hint: "السعودية، الاسترخاء، العائلية" },
  { id: "decor", title: "تنسيقات المناسبات", icon: Flower2, hint: "صور الباقات وتفاصيل التجهيز" },
  { id: "dining", title: "تجهيز طاولة الطعام", icon: UtensilsCrossed, hint: "عدد الضيوف وتجهيز الطاولة" },
  { id: "seating", title: "الجلسات الخارجية", icon: Armchair, hint: "اختر الجلسة وعدد الأشخاص" },
  { id: "cinema", title: "السينما", icon: Projector, hint: "اختر وقت جلسة السينما" },
  { id: "water", title: "الألعاب المائية", icon: Waves, hint: "ألعاب للكبار والأطفال" },
  { id: "games", title: "الألعاب الترفيهية", icon: Dice5, hint: "بوكس الألعاب أو طاولة مع البوكس" },
  {
    id: "essentials",
    title: "الطلبات الإضافية",
    icon: ShoppingBasket,
    hint: "مستلزمات وخدمات لراحتك أثناء الإقامة",
  },
] as const;

const catalog = getAllowedAddons("resort");

export default function ResortAddons({
  selection,
  onChange,
}: {
  selection: AddonSelection;
  onChange: (next: AddonSelection) => void;
}) {
  const selected = catalog.filter((item) => selection.ids.includes(item.id));
  const covered = includedUnits(selected, selection.quantities);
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

  return (
    <Accordion type="single" collapsible className="resort-extras">
      {groups.map((group) => {
        const items = catalog.filter((item) => item.group === group.id);
        const chosen = selected.filter((item) => item.group === group.id);

        return (
          <AccordionItem key={group.id} value={group.id}>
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
              {group.id === "seating" ? (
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
}
