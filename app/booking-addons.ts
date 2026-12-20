import serviceCatalog from "./resort-service-catalog.json";
import guide from "./guest-service-guide.json";

const { games, cinema } = serviceCatalog.leisure;
export const waterPackage = {
  title: "باقة ألعاب مائية",
  price: guide.water.price,
  description: `تشمل ${guide.water.size} ألعاب مائية للكبار والأطفال، حسب اختيارك`,
  details: guide.water.notes,
  detailsLabel: "ملاحظات",
};
const gamesBox = {
  title: "بوكس الألعاب",
  price: 50,
  details: games.contents,
  note: games.notes[0],
};
const slide = guide.restHouse.find((item) => item.id === "inflatable-slide")!;
const saudiHospitality = serviceCatalog.hospitality.find((item) => item.id === "saudi-hospitality")!;

export type BookingAddon = {
  id: string;
  property: "resort" | "stay" | "chalet";
  group: "hospitality" | "decor" | "water" | "seating" | "cinema" | "games" | "essentials" | "dining";
  title: string;
  price?: number;
  description?: string;
  details: string[];
  detailsLabel?: string;
  note?: string;
  photos?: string[];
  image?: string;
  capacity?: number;
  requiresGroup?: string;
  variantGroup?: string;
  variantLabel?: string;
  included?: Partial<Record<string, number>>;
  includesWaterGames?: boolean;
  quantity?: boolean;
};

const seating = [
  {
    id: "romantic",
    title: "جلسة بإطار مثلث · شخصان",
    price: 300,
    description: "طاولة وكرسيان داخل إطار مثلث، مع تنسيق بالورد والشموع",
    capacity: 2,
    image: "/assets/jalsat_1.webp",
  },
  {
    id: "tent",
    title: "الخيمة الهرمية · شخصان",
    price: 300,
    description: "خيمة هرمية تضم طاولة صغيرة وجلسة أرضية مع تنسيق بالورد والشموع",
    capacity: 2,
    image: "/assets/jalsat_2.webp",
  },
  {
    id: "floor-table",
    title: "جلسة أرضية · 4 أشخاص",
    price: 200,
    description: "جلسة أرضية مجهزة بطاولة ووسائد مع تنسيق بالورد والشموع",
    capacity: 4,
    image: "/assets/jalsat_3.webp",
  },
  {
    id: "seating-4",
    title: "جلسة أرضية بإطار خشبي · 4 أشخاص",
    price: 300,
    description: "جلسة أرضية بإطار خشبي مجهزة بطاولة ووسائد مع تنسيق بالورد والشموع",
    capacity: 4,
    image: "/assets/jalsat_4.webp",
  },
  {
    id: "seating-8",
    title: "جلسة أرضية بإطار خشبي · 8 أشخاص",
    price: 550,
    description: "جلسة أرضية بإطار خشبي مجهزة بطاولة ووسائد مع تنسيق بالورد والشموع",
    capacity: 8,
    image: "/assets/jalsat_5.webp",
  },
  {
    id: "seating-12",
    title: "جلسة أرضية بإطار خشبي · 12 شخصا",
    price: 650,
    description: "جلسة أرضية بإطار خشبي مجهزة بطاولة ووسائد مع تنسيق بالورد والشموع",
    capacity: 12,
    image: "/assets/jalsat_6.webp",
  },
];

const diningPrices = [
  { capacity: 6, plain: 199, decorated: 399 },
  { capacity: 12, plain: 399, decorated: 599 },
  { capacity: 18, plain: 599, decorated: 799 },
  { capacity: 24, plain: 799, decorated: 999 },
  { capacity: 32, plain: 999, decorated: 1199 },
];
const tableDecor = [
  "طاولات زجاجية",
  "كراسي أكريليك شفافة",
  "أطقم تقديم متكاملة",
  "مناديل قماش",
  "تنسيق زهور",
  "حوامل مع شموع",
];

const diningOptions = diningPrices.flatMap(({ capacity, plain, decorated }) => {
  const guests = capacity + (capacity <= 10 ? " أشخاص" : " شخصًا");
  const setups = [
    { key: "plain", price: plain, label: "بدون تنسيق", description: "طاولات وكراسي فقط", details: [] },
    {
      key: "decorated",
      price: decorated,
      label: "مع تنسيق",
      description: "طاولات وكراسي مع تنسيق متكامل",
      details: tableDecor,
    },
  ];
  return setups.map(
    ({ key, price, label, description, details }): BookingAddon => ({
      id: `dining-${capacity}-${key}`,
      property: "resort",
      group: "dining",
      variantGroup: "dining",
      variantLabel: label,
      title: `طاولات الطعام · ${guests} · ${label}`,
      capacity,
      price,
      description,
      details,
    }),
  );
});

const cinemaOptions = [
  { id: "cinema-early", time: "7–10 مساء" },
  { id: "cinema-late", time: "11 مساء–2 صباحا" },
].map(
  ({ id, time }): BookingAddon => ({
    id,
    property: "resort",
    group: "cinema",
    title: `سينما · ${time}`,
    price: cinema.price,
    variantGroup: "cinema",
    variantLabel: time,
    details: cinema.contents,
  }),
);

export const driverRoom = {
  id: "driver-room",
  property: "resort",
  group: "essentials",
  title: "غرفة السائق",
  description: guide.notes.driver,
  price: 0,
  details: [],
} satisfies BookingAddon;

export const staySlide = {
  id: "water-game",
  property: "stay",
  group: "water",
  title: slide.title,
  price: slide.price,
  image: slide.image,
  details: [],
} satisfies BookingAddon;

const sharedHospitality = {
  group: "hospitality",
  title: saudiHospitality.title,
  price: saudiHospitality.price,
  details: saudiHospitality.details,
  quantity: true,
} as const;

function essentialsFor(property: BookingAddon["property"]) {
  const ids = ["towels", "bath-kit"];
  if (property !== "stay") ids.push("incense");
  if (property === "resort") ids.push("ice-box", "floor-mattress");

  return ids.map((id): BookingAddon => {
    const item = serviceCatalog.essentials.find((entry) => entry.id === id)!;
    return {
      ...item,
      id: property === "resort" ? id : `${property}-${id}`,
      title: property === "chalet" && id === "incense" ? "تبخير الشاليه" : item.title,
      property,
      group: "essentials",
      quantity: true,
    };
  });
}

export const BOOKING_ADDONS: BookingAddon[] = [
  ...serviceCatalog.hospitality.map(
    (pack): BookingAddon => ({
      ...pack,
      property: "resort",
      group: "hospitality",
      quantity: true,
    }),
  ),
  ...serviceCatalog.decor.map(
    (pack): BookingAddon => ({
      ...pack,
      property: "resort",
      group: "decor",
      variantGroup: "coordination",
    }),
  ),
  ...diningOptions,
  ...seating.map(
    (item): BookingAddon => ({
      ...item,
      property: "resort",
      group: "seating",
      variantGroup: "outdoor",
      details: [],
    }),
  ),
  {
    id: "seating-cake",
    property: "resort",
    group: "seating",
    requiresGroup: "outdoor",
    title: "كيك وعصير مع الجلسة",
    price: 170,
    details: [],
  },
  ...cinemaOptions,
  { ...waterPackage, id: "resort-water", property: "resort", group: "water" },
  {
    ...gamesBox,
    id: "games-box",
    property: "resort",
    group: "games",
    variantGroup: "games",
    description: "بدون طاولة",
  },
  {
    id: "games-table",
    property: "resort",
    group: "games",
    title: "طاولة مع بوكس الألعاب",
    price: 150,
    description: "تشمل 4 كراسي",
    details: games.contents,
    variantGroup: "games",
  },
  ...essentialsFor("resort"),
  driverRoom,
  { ...sharedHospitality, id: "stay-saudi-hospitality", property: "stay" },
  staySlide,
  ...essentialsFor("stay"),
  {
    ...sharedHospitality,
    id: "chalet-saudi-hospitality",
    property: "chalet",
    included: { "chalet-incense": saudiHospitality.included.incense },
  },
  { ...waterPackage, id: "chalet-water", property: "chalet", group: "water" },
  {
    ...gamesBox,
    id: "chalet-games-box",
    property: "chalet",
    group: "games",
    description: "بوكس الألعاب الجماعية",
  },
  ...essentialsFor("chalet"),
];

export function getAllowedAddons(property: string, accommodation?: string) {
  return BOOKING_ADDONS.filter((addon) => {
    if (addon.property !== property) return false;
    return (
      addon.id !== staySlide.id ||
      accommodation === undefined ||
      accommodation === "21" ||
      accommodation === "both"
    );
  });
}
