import type { Stay } from "./stays";

export const connectedCapacity = 35;
export const additionalGuestLimits = { stay: 70, chalet: 25 };
export const connectingDoorNote = `يمكن فتح باب الربط عند حجز الكوخين معًا، وتصل السعة إلى ${connectedCapacity} ضيفًا`;

const poolSupervision = "يُرجى إشراف الأهل على الأطفال في المسبح طوال الوقت.";
export function stayNotes(unit: Stay) {
  switch (unit.property) {
    case "stay":
      return [
        `سعة القسم للتجمعات ${unit.capacity} ضيفًا، ويمكن استقبال حتى ${additionalGuestLimits.stay} ضيفًا برسوم إضافية.`,
        poolSupervision,
      ];
    case "chalet":
      return [
        `الشاليه يتسع لـ${unit.capacity} ضيفًا، ويمكن استقبال حتى ${additionalGuestLimits.chalet} ضيفًا برسوم إضافية.`,
        poolSupervision,
      ];
    default:
      return ["يشترط إشراف الأهل على الأطفال طوال استخدام المسبح"];
  }
}
