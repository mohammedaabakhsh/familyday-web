import {
  Armchair,
  Bath,
  BedDouble,
  DoorOpen,
  House,
  Landmark,
  Leaf,
  PanelsTopLeft,
  Toilet,
  ToyBrick,
  TreePalm,
  UsersRound,
  Volleyball,
  Waves,
  type LucideIcon,
} from "lucide-react";

type Highlight = { icon: LucideIcon; label: string; detail?: string };

const dome = [
  { icon: Bath, label: "بانيو داخلي", detail: "بانيو في غرفة النوم" },
  { icon: Waves, label: "جاكوزي بالمسبح", detail: "جاكوزي في المسبح الخاص" },
];
const adultPool = { icon: Waves, label: "مسبح للكبار" };
const greek = [{ icon: Landmark, label: "واجهات بيضاء بأقواس زرقاء" }];

// Keep the short search labels and their longer descriptions together.
export const stayHighlights: Record<number, Highlight[]> = {
  1: dome,
  12: dome,
  2: [{ icon: Bath, label: "بانيو خارجي بخصوصية كاملة" }],
  3: [
    { icon: Armchair, label: "صالة واسعة", detail: "صالة داخلية واسعة" },
    { icon: DoorOpen, label: "إمكانية الربط برويال", detail: "باب داخلي يربط بكوخ رويال" },
  ],
  4: greek,
  13: greek,
  5: [{ icon: TreePalm, label: "طابع أفريقي بالخشب والبامبو والقش" }],
  6: [{ icon: Leaf, label: "مظلة من القش بجوار المسبح" }],
  7: [{ icon: PanelsTopLeft, label: "واجهة زجاجية بإطار أبيض" }],
  8: [{ icon: House, label: "صالة بسقف خشبي مائل" }],
  9: [
    { icon: House, label: "أكبر أكواخ المنتجع" },
    { icon: DoorOpen, label: "إمكانية الربط بالكلاسيكي", detail: "باب داخلي يربط بالكوخ الكلاسيكي" },
  ],
  10: [
    { icon: PanelsTopLeft, label: "واجهات بانورامية", detail: "واجهات زجاجية تطل على حديقة خاصة" },
    { icon: Bath, label: "جاكوزي بغرفة النوم", detail: "بانيو مع جاكوزي في غرفة النوم" },
  ],
  20: [adultPool, { icon: Waves, label: "مسبح مستقل للأطفال" }],
  21: [adultPool, { icon: Volleyball, label: "ملعب كرة طائرة" }],
  30: [
    { icon: ToyBrick, label: "غرفة ألعاب للأطفال" },
    { icon: Waves, label: "مسبح أطفال بزحليقة", detail: "مسبح أطفال بزحليقة مزدوجة" },
  ],
};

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
