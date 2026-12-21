import serviceCatalog from "./resort-service-catalog.json";
import guide from "./guest-service-guide.json";

const { games, cinema } = serviceCatalog.leisure;
export const serviceTitles = {
  hospitality: "باقات الضيافة",
  singleHospitality: "باقة الضيافة",
  decor: "تنسيقات المناسبات",
  dining: "تجهيز طاولة الطعام",
  seating: "الجلسات الخارجية",
  cinema: cinema.title,
  water: "الألعاب المائية",
  games: "الألعاب الترفيهية",
  essentials: "الطلبات الإضافية",
  restaurant: "المطعم",
};
export const resortGamesHint = "بوكس الألعاب أو طاولة مع البوكس";
export const essentialsHint = "مستلزمات وخدمات لراحتك أثناء الإقامة";

export const waterPackage = {
  title: "باقة ألعاب مائية",
  price: guide.water.price,
  description: `تشمل ${guide.water.size} ألعاب مائية للكبار والأطفال، حسب اختيارك`,
  details: [guide.notes.games],
  detailsLabel: "ملاحظات",
};
const gamesBox = {
  title: "بوكس الألعاب",
  price: 50,
  details: games.contents,
  note: guide.notes.games,
};
const saudiHospitality = serviceCatalog.hospitality.find((item) => item.id === "saudi-hospitality")!;

export type BookingAddon = {
  id: string;
  property: "resort" | "stay" | "chalet";
  group: "hospitality" | "decor" | "water" | "seating" | "cinema" | "games" | "essentials" | "dining";
  title: string;
  price?: number;
  originalPrice?: number;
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

export function availableCapacities(options: BookingAddon[]) {
  const counts = options.flatMap(({ capacity }) => (capacity === undefined ? [] : [capacity]));
  return [...new Set(counts)].sort((a, b) => a - b);
}

export function guestCount(count: number) {
  if (count === 2) return "شخصين";
  return count > 10 ? `${count} شخصًا` : `${count} أشخاص`;
}

const seating = [
  {
    id: "romantic",
    title: "جلسة بإطار مثلث",
    price: 300,
    description: "طاولة وكرسيان داخل إطار مثلث، مع تنسيق بالورد والشموع",
    capacity: 2,
    image: "/assets/imgs/services/jalsat_1.webp",
  },
  {
    id: "tent",
    title: "الخيمة الهرمية",
    price: 300,
    description: "خيمة هرمية تضم طاولة صغيرة وجلسة أرضية مع تنسيق بالورد والشموع",
    capacity: 2,
    image: "/assets/imgs/services/jalsat_2.webp",
  },
  {
    id: "floor-table",
    title: "جلسة أرضية",
    price: 200,
    description: "جلسة أرضية مجهزة بطاولة ووسائد مع تنسيق بالورد والشموع",
    capacity: 4,
    image: "/assets/imgs/services/jalsat_3.webp",
  },
  {
    id: "seating-4",
    title: "جلسة أرضية بإطار خشبي",
    price: 300,
    description: "جلسة أرضية بإطار خشبي مجهزة بطاولة ووسائد مع تنسيق بالورد والشموع",
    capacity: 4,
    image: "/assets/imgs/services/jalsat_4.webp",
  },
  {
    id: "seating-8",
    title: "جلسة أرضية بإطار خشبي",
    price: 550,
    description: "جلسة أرضية بإطار خشبي مجهزة بطاولة ووسائد مع تنسيق بالورد والشموع",
    capacity: 8,
    image: "/assets/imgs/services/jalsat_5.webp",
  },
  {
    id: "seating-12",
    title: "جلسة أرضية بإطار خشبي",
    price: 650,
    description: "جلسة أرضية بإطار خشبي مجهزة بطاولة ووسائد مع تنسيق بالورد والشموع",
    capacity: 12,
    image: "/assets/imgs/services/jalsat_6.webp",
  },
];

export const seatingExtrasLabel = "إضافات اختيارية";
export const seatingCake = {
  id: "seating-cake",
  property: "resort",
  group: "seating",
  requiresGroup: "outdoor",
  title: "كيك وعصير مع الجلسة",
  price: 170,
  details: [],
} satisfies BookingAddon;

export const diningPrices = [
  { capacity: 6, plain: 199, decorated: 399 },
  { capacity: 12, plain: 399, decorated: 599 },
  { capacity: 18, plain: 599, decorated: 799 },
  { capacity: 24, plain: 799, decorated: 999 },
  { capacity: 32, plain: 999, decorated: 1199 },
];
export const tableDecor = [
  "طاولات زجاجية",
  "كراسي أكريليك شفافة",
  "أطقم تقديم متكاملة",
  "مناديل قماش",
  "تنسيق زهور",
  "حوامل مع شموع",
];

export const diningSetups = [
  { key: "plain" as const, label: "بدون تنسيق", description: "طاولات وكراسي فقط", details: [] },
  {
    key: "decorated" as const,
    label: "مع تنسيق",
    description: "طاولات وكراسي مع تنسيق متكامل",
    details: tableDecor,
  },
];

const diningOptions = diningPrices.flatMap((row) =>
  diningSetups.map(
    ({ key, label, description, details }): BookingAddon => ({
      id: `dining-${row.capacity}-${key}`,
      property: "resort",
      group: "dining",
      variantGroup: "dining",
      variantLabel: label,
      title: `طاولات الطعام · ${guestCount(row.capacity)} · ${label}`,
      capacity: row.capacity,
      price: row[key],
      description,
      details,
    }),
  ),
);

export const cinemaSlots = cinema.slots.map(({ id, start, end }) => {
  const from = start % 12 || 12;
  const to = end % 12 || 12;
  const startPeriod = start < 12 ? "صباحًا" : "مساءً";
  const endPeriod = end < 12 ? "صباحًا" : "مساءً";
  return {
    id,
    label: `${from}${startPeriod === endPeriod ? "" : " " + startPeriod}–${to} ${endPeriod}`,
    description: `من ${from} ${startPeriod} إلى ${to} ${endPeriod}`,
  };
});

const cinemaOptions = cinemaSlots.map(
  ({ id, label }): BookingAddon => ({
    id,
    property: "resort",
    group: "cinema",
    title: `${cinema.title} · ${label}`,
    price: cinema.price,
    variantGroup: "cinema",
    variantLabel: label,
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
  title: guide.staySlide.title,
  price: guide.staySlide.price,
  image: guide.staySlide.image,
  details: [],
} satisfies BookingAddon;

// The guide shows these photos immediately. During booking the same images
// are loaded only when the guest opens the corresponding photo control.
export type ServicePhoto = { src: string; width?: number; height?: number };
export const servicePhotos = {
  dining: { src: guide.diningImage, width: 2400, height: 2400 },
  games: { src: games.image, width: 2400, height: 2400 },
  cinema: { src: cinema.image, width: 1448, height: 1086 },
  slide: { src: staySlide.image, width: 720, height: 720 },
} satisfies Record<string, ServicePhoto>;

export const sharedHospitality = {
  group: "hospitality",
  title: saudiHospitality.title,
  price: saudiHospitality.price,
  details: saudiHospitality.details,
  quantity: true,
} as const;

function essentialsFor(property: BookingAddon["property"]) {
  return serviceCatalog.essentials
    .filter(
      ({ id }) =>
        property === "resort" ||
        id === "towels" ||
        id === "bath-kit" ||
        (property === "chalet" && id === "incense"),
    )
    .map(
      (item): BookingAddon => ({
        ...item,
        id: property === "resort" ? item.id : `${property}-${item.id}`,
        title: property === "chalet" && item.id === "incense" ? "تبخير الشاليه" : item.title,
        property,
        group: "essentials",
        quantity: true,
      }),
    );
}

export const resortEssentials = essentialsFor("resort");
export const stayEssentials = essentialsFor("stay");
export const chaletEssentials = essentialsFor("chalet");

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
      variantLabel: item.title,
      title: `${item.title} · ${guestCount(item.capacity)}`,
      property: "resort",
      group: "seating",
      variantGroup: "outdoor",
      details: [],
    }),
  ),
  seatingCake,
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
  ...resortEssentials,
  driverRoom,
  { ...sharedHospitality, id: "stay-saudi-hospitality", property: "stay" },
  staySlide,
  ...stayEssentials,
  {
    ...sharedHospitality,
    id: "chalet-saudi-hospitality",
    property: "chalet",
    included: { "chalet-incense": saudiHospitality.included.incense },
  },
  { ...waterPackage, id: "chalet-water", property: "chalet", group: "water" },
  { ...gamesBox, id: "chalet-games-box", property: "chalet", group: "games" },
  ...chaletEssentials,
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
