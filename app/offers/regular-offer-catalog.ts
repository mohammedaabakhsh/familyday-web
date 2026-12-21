import { selectedStay } from "../stays/stays";

export type RegularOfferInput = {
  id: string;
  venue: "resort" | "stay" | "chalet";
  featured: boolean;
  title: string;
  image: string;
  discount: number;
  days: number[];
  shortStay?: boolean;
};

// Published recurring offers, in display order. Dates and benefits for limited campaigns live separately.
export const regularOfferCatalog: RegularOfferInput[] = [
  {
    venue: "resort",
    featured: true,
    id: "ten-hours",
    image: selectedStay("1").images[0],
    title: "عرض 10 ساعات",
    discount: 45,
    days: [0, 1, 2, 3],
    shortStay: true,
  },
  {
    venue: "resort",
    featured: true,
    id: "midweek",
    image: selectedStay("2").images[0],
    title: "عرض وسط الأسبوع",
    discount: 20,
    days: [6, 0, 1, 2, 3],
  },
  {
    venue: "resort",
    featured: true,
    id: "thursday",
    title: "عرض الخميس",
    discount: 15,
    days: [4],
    image: selectedStay("10").images[0],
  },
  {
    venue: "resort",
    featured: true,
    id: "friday",
    title: "عرض الجمعة",
    discount: 10,
    days: [5],
    image: selectedStay("9").images[0],
  },
  {
    id: "stay-midweek",
    image: "/assets/imgs/stay/sec1_1.webp",
    venue: "stay",
    title: "عرض وسط الأسبوع",
    discount: 25,
    days: [6, 0, 1, 2, 3],
    featured: true,
  },
  {
    id: "stay-thursday",
    image: "/assets/imgs/stay/sec2_1.webp",
    venue: "stay",
    title: "عرض الخميس",
    discount: 10,
    days: [4],
    featured: false,
  },
  {
    id: "chalet-midweek",
    image: "/assets/imgs/chalet/chalet_2.webp",
    venue: "chalet",
    title: "عرض وسط الأسبوع",
    discount: 15,
    days: [6, 0, 1, 2, 3],
    featured: true,
  },
  {
    id: "chalet-weekend",
    image: "/assets/imgs/chalet/chalet_1.webp",
    venue: "chalet",
    title: "عرض نهاية الأسبوع",
    discount: 10,
    days: [4, 5],
    featured: false,
  },
];
