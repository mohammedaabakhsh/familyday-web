import cabins from "./cabins.json";

export const chaletGroundFloor = [
  "غرفة نوم بسريرين مفردين",
  "الصالة الداخلية تتسع لـ15 شخصًا مع إطلالة على المسبح",
  "باب مباشر من الصالة إلى ساحة المسبح",
  "تلفزيون ذكي في الصالة",
  "طاولة طعام لـ8 أشخاص",
  "غرفة ألعاب الأطفال بإطلالة على المسبح",
  "مطبخ",
  "حمام",
];

export const chaletUpperFloor = [
  "غرفة النوم الرئيسية بسرير مزدوج",
  "حمام خاص داخل غرفة النوم الرئيسية",
  "تلفزيون ذكي في غرفة النوم الرئيسية",
];

export const chaletIndependentMajlis = [
  "يتسع لـ10 أشخاص",
  "مدخل خاص",
  "حمام خاص بالمجلس المستقل",
  "تلفزيون ذكي في المجلس",
];

// Details and photo order from the approved Family Day guide.
export const chalet: (typeof cabins)[number] = {
  id: 30,
  property: "chalet",
  name: "شاليه يوم العائلة",
  suitable: "مناسب للعائلات",
  capacity: 15,
  rooms: 2,
  bathrooms: 3,
  indoor: [...chaletGroundFloor, ...chaletUpperFloor, ...chaletIndependentMajlis],
  outdoor: ["مسبح أطفال بعمق 60 سم", "زحليقة مزدوجة", "كرسي تشميس", "دش خارجي"],
  kitchen: ["موقد كهربائي", "موقد غاز", "فرن", "ميكروويف", "ثلاجة", "غلاية", "أدوات مطبخ أساسية"],
  kitchenNote: "",
  stayFeatures: ["تلفزيون ذكي"],
  combinedNote: "",
  images: ["/assets/imgs/chalet/chalet_2.webp", "/assets/imgs/chalet/chalet_1.webp"],
  imageLabels: ["مسبح الأطفال", "المسبح والمنطقة الخارجية"],
  tourUrl: "/assets/site/visuals/chalet-map/index.html",
  stayNotes: [
    "الشاليه يتسع لـ15 ضيفًا، ويمكن استقبال حتى 25 ضيفًا برسوم إضافية.",
    "يُرجى إشراف الأهل على الأطفال في المسبح طوال الوقت.",
  ],
};
