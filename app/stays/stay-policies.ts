import { stayTimes } from "../booking/booking-dates";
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

export const changePolicy = { hours: 72, limit: 1 };
export const policyEntries = [
  {
    id: "stay-times",
    question: "ما أوقات الدخول والخروج؟",
    answer: `الدخول الساعة ${stayTimes.arrivalLabel}، والخروج الساعة ${stayTimes.departureLabel}`,
  },
  {
    id: "changes",
    question: "هل يمكن تعديل الحجز؟",
    answer: `يمكنك تعديل تاريخ الحجز أو مكان الإقامة أو كليهما مرة واحدة، قبل موعد الدخول بـ${changePolicy.hours} ساعة على الأقل، حسب التوفر. إذا ارتفع السعر، يُسدّد الفرق. وإذا انخفض السعر أو بقي أقل من ${changePolicy.hours} ساعة أو سبق لك التعديل، فيُرجى التواصل معنا.`,
  },
  {
    id: "cancellation",
    question: "هل يمكن إلغاء الحجز؟",
    answer: "يمكنك طلب إلغاء الحجز من خلال التواصل معنا، ويخضع الإلغاء للشروط والأحكام المعتمدة.",
  },
  {
    question: "هل سعة الضيوف المذكورة للاستقبال أم للمبيت؟",
    answer:
      "السعة المذكورة مخصصة لاستقبال الضيوف، ويمكنك الاطلاع على عدد غرف النوم والأسرّة في تفاصيل الإقامة",
  },
  {
    question: "ما تعليمات استخدام المسبح؟",
    answer:
      "حرصًا على سلامة الأطفال، يُشترط إشراف الأهل عليهم طوال فترة استخدام المسبح، والإدارة غير مسؤولة عن الحوادث الناتجة عن عدم الإشراف",
  },
  {
    question: "هل يُسمح بإحضار سماعات خارجية؟",
    answer: "يُسمح بإحضار سماعات خارجية",
    resortAnswer:
      "لا يُسمح بإحضار سماعات خارجية حرصًا على راحة جميع الضيوف، وتتوفر سماعات داخلية في جميع الأكواخ",
  },
];

export function policyFor(venue: string) {
  return policyEntries.map(({ question, answer, resortAnswer }) => ({
    question,
    answer: venue === "resort" && resortAnswer ? resortAnswer : answer,
  }));
}
