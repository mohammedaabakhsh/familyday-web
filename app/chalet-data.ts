import cabins from "./cabins.json";

export const chaletGroundFloor = [
  "غرفة نوم بسريرين مفردين",
  "صالة داخلية تتسع لـ15 شخصا وتطل على المسبح",
  "باب مباشر من الصالة إلى ساحة المسبح",
  "طاولة طعام لـ8 أشخاص",
  "غرفة ألعاب الأطفال بإطلالة على المسبح",
  "مطبخ وحمام مشترك",
];

export const chaletUpperFloor = [
  "غرفة نوم رئيسية بسرير مزدوج",
  "حمام خاص داخل غرفة النوم الرئيسية",
];

export const chaletIndependentMajlis = [
  "مجلس يتسع لـ10 أشخاص",
  "مدخل خاص",
  "حمام خاص بالمجلس",
  "تلفزيون ذكي",
];

// Details and photo order from the approved Family Day guide.
export const chalet: typeof cabins[number] = {
  id: 30,
  property: "chalet",
  name: "شاليه يوم العائلة",
  suitable: "مناسب للعائلات",
  description: "شاليه مستقل من دورين يضم غرفتي نوم ومجلسا مستقلا وغرفة ألعاب ومسبحا للأطفال بزحليقة مزدوجة.",
  capacity: 15,
  rooms: 2,
  bathrooms: 3,
  bathSummary: "3 حمامات",
  quickFacts: {beds: "سرير مزدوج وسريران مفردان", poolDimensions: "", poolJacuzzi: false},
  indoor: [...chaletGroundFloor, ...chaletUpperFloor, ...chaletIndependentMajlis],
  outdoor: ["مسبح أطفال بعمق 60 سم", "زحليقة مزدوجة", "كرسي تشميس", "دش خارجي"],
  kitchen: ["موقد كهربائي", "موقد غاز", "فرن", "ميكروويف", "ثلاجة", "غلاية", "أدوات مطبخ أساسية"],
  kitchenNote: "",
  stayFeatures: ["تلفزيون ذكي في الصالة وغرفة النوم الرئيسية والمجلس المستقل", "مسبح خاص محجوب عن الأنظار من الخارج"],
  combinedNote: "",
  images: [2, 1, ...Array.from({length: 16}, (_, i) => i + 3)].map(id => `https://familydaystay.com/imgs/chalet_${id}.webp?v=20261110-natural-photos-v1`),
  imageLabels: ["مسبح الأطفال", "المسبح والمنطقة الخارجية", "زحليقة المسبح", "الدش الخارجي", "الصالة الداخلية", "الصالة الداخلية", "الصالة الداخلية", "طاولة الطعام", "غرفة ألعاب الأطفال", "غرفة ألعاب الأطفال", "مدخل الغرف والدرج", "غرفة النوم الرئيسية", "غرفة النوم الرئيسية", "حمام غرفة النوم الرئيسية", "غرفة النوم الثانية", "المطبخ", "الحمام المشترك", "المجلس المستقل"],
  tourUrl: "https://familydaystay.com/site/visuals/chalet-map/?from=chalet-details",
  stayNotes: ["يتسع الشاليه لـ15 ضيفا، ويمكن استقبال حتى 25 ضيفا برسوم إضافية.", "يرجى إشراف الأهل على الأطفال في المسبح طوال الوقت."],
};
