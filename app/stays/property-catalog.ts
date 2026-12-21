export type Property = {
  id: string;
  name: string;
  shortName: string;
  location: string;
  branch: string;
  disabled?: boolean;
  mapUrl: string;
  locationImage?: { src: string; position: string };
};

// Keep these ids stable. They are shared by routes, accommodation data and saved drafts.
export const PROPERTIES: Property[] = [
  {
    id: "resort",
    name: "منتجع يوم العائلة",
    shortName: "المنتجع",
    branch: "خليج سلمان",
    location: "جدة · خليج سلمان",
    mapUrl: "https://maps.app.goo.gl/FLmawLadNaa3uYpJ8?g_st=ic",
    locationImage: { src: "/assets/imgs/resort/dome_1.webp", position: "50% 24%" },
  },
  {
    id: "resort-obhur",
    name: "منتجع يوم العائلة · أبحر",
    shortName: "منتجع أبحر",
    branch: "أبحر",
    location: "جدة · أبحر",
    mapUrl: "",
    disabled: true,
  },
  {
    id: "stay",
    name: "استراحة يوم العائلة",
    shortName: "الاستراحة",
    branch: "خليج سلمان",
    location: "جدة · خليج سلمان",
    mapUrl: "https://maps.app.goo.gl/i7BhZbfkRLyV68eFA?g_st=ic",
    locationImage: { src: "/assets/imgs/stay/sec1_1.webp", position: "50% 46%" },
  },
  {
    id: "chalet",
    name: "شاليه يوم العائلة",
    shortName: "الشاليه",
    branch: "حي المروج",
    location: "جدة · المروج",
    mapUrl: "https://maps.app.goo.gl/np6uD3XvCQTCr4ff7",
    locationImage: { src: "/assets/imgs/chalet/chalet_2.webp", position: "50% 58%" },
  },
];

export const getProperty = (id: string) => PROPERTIES.find((place) => place.id === id);
