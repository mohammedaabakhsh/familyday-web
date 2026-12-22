import {
  Armchair,
  Bath,
  BedDouble,
  DoorOpen,
  House,
  PanelsTopLeft,
  Toilet,
  ToyBrick,
  UsersRound,
  Volleyball,
  Waves,
  type LucideIcon,
} from "lucide-react";

import { stays } from "./stays";

type Highlight = { icon: LucideIcon; label: string; detail?: string; comparison?: true | string };

// Each unit selects its own ordered keys. true reuses the card label in the comparison.
const highlights: Record<string, Highlight> = {
  indoorBath: { icon: Bath, label: "بانيو داخلي", detail: "بانيو في غرفة النوم" },
  poolJacuzzi: { icon: Waves, label: "جاكوزي بالمسبح", detail: "جاكوزي في المسبح الخاص" },
  outdoorBath: { icon: Bath, label: "بانيو خارجي بخصوصية كاملة" },
  spaciousLounge: { icon: Armchair, label: "صالة واسعة", detail: "صالة داخلية واسعة", comparison: true },
  royalDoor: {
    icon: DoorOpen,
    label: "إمكانية الربط برويال",
    detail: "باب داخلي يربط بكوخ رويال",
    comparison: "باب داخلي للربط مع كوخ رويال",
  },
  panorama: { icon: PanelsTopLeft, label: "واجهات بانورامية", detail: "واجهات زجاجية تطل على حديقة خاصة" },
  bedroomJacuzzi: { icon: Bath, label: "جاكوزي بغرفة النوم", detail: "بانيو مع جاكوزي في غرفة النوم" },
  largestCabin: { icon: House, label: "أكبر أكواخ المنتجع", comparison: true },
  classicDoor: {
    icon: DoorOpen,
    label: "إمكانية الربط بالكلاسيكي",
    detail: "باب داخلي يربط بالكوخ الكلاسيكي",
    comparison: "باب داخلي للربط مع الكوخ الكلاسيكي",
  },
  adultPool: { icon: Waves, label: "مسبح للكبار" },
  childrenPool: { icon: Waves, label: "مسبح مستقل للأطفال" },
  volleyball: { icon: Volleyball, label: "ملعب كرة طائرة" },
  playroom: { icon: ToyBrick, label: "غرفة ألعاب للأطفال" },
  slidePool: { icon: Waves, label: "مسبح أطفال بزحليقة", detail: "مسبح أطفال بزحليقة مزدوجة" },
};

export const stayHighlights: Record<number, Highlight[]> = Object.fromEntries(
  stays.map((unit) => [
    unit.id,
    unit.highlights.map((key) => {
      if (!Object.hasOwn(highlights, key)) throw new Error(`Unknown highlight ${key} for stay ${unit.id}`);
      return highlights[key];
    }),
  ]),
);

export const capacity = (count: number) =>
  count === 2 ? "حتى ضيفين" : `حتى ${count} ${count <= 10 ? "ضيوف" : "ضيفًا"}`;

export function stayFacts({
  capacity: count,
  rooms,
  bathrooms,
}: {
  capacity: number;
  rooms: number;
  bathrooms: number;
}) {
  return [
    { icon: UsersRound, title: "سعة الضيوف", value: capacity(count) },
    {
      icon: BedDouble,
      title: "غرف النوم",
      value: rooms === 1 ? "غرفة نوم" : rooms === 2 ? "غرفتا نوم" : `${rooms} غرف نوم`,
    },
    {
      icon: Toilet,
      title: "الحمامات",
      value: bathrooms === 1 ? "حمام واحد" : bathrooms === 2 ? "حمامان" : `${bathrooms} حمامات`,
    },
  ];
}
