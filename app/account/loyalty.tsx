import { useContext } from "react";
import { Check, Gift } from "lucide-react";
import { MemberContext } from "./member";

const terms = [
  "بطاقة واحدة لجميع وجهات يوم العائلة.",
  "يُضاف ختم واحد تلقائيًا بعد انتهاء كل إقامة مكتملة، مهما كان عدد الليالي.",
  "تُحتسب الحجوزات المشمولة بالعروض والخصومات، ولا تُحتسب الحجوزات الملغاة.",
  "بعد جمع 3 أختام تحصل على ليلة واحدة مجانية في الحجز الرابع.",
  "يمكن جمع الأختام طوال العام، بما في ذلك المواسم والإجازات.",
  "لا يمكن استخدام الليلة المجانية خلال الإجازات المدرسية والإجازة الصيفية والمواسم التي تحددها الإدارة.",
  "لا تنتهي صلاحية الأختام أو المكافآت.",
  "تبدأ دورة جديدة بعد استخدام المكافأة.",
  "تُطبّق الشروط والأحكام.",
];

export function Loyalty({ showTerms, onLogin }: { showTerms: boolean; onLogin: () => void }) {
  const member = useContext(MemberContext);
  const earned = member?.loyalty.stamps ?? 0;
  const ready = !!member?.loyalty.rewards;
  return (
    <>
      <section className="account-info-card loyalty-info">
        <Gift size={38} />
        <h2>بطاقة ولاء يوم العائلة</h2>
        <p>اختم 3 حجوزات… والرابع علينا</p>
        <div className="loyalty-stamps" aria-hidden="true">
          {[1, 2, 3].map((n) => (
            <span key={n} className={earned >= n ? "earned" : undefined}>
              {earned >= n ? <Check /> : n}
              <small>حجز</small>
            </span>
          ))}
          <span>
            <Gift size={22} />
            <small>مجانًا</small>
          </span>
        </div>
        {member ? (
          <>
            <p>
              الأختام المكتسبة {earned} من 3 · المتبقي {Math.max(0, 3 - earned)}
            </p>
            {ready && (
              <button className="primary" onClick={member.redeem}>
                استخدام المكافأة
              </button>
            )}
          </>
        ) : (
          <>
            <p>سجّل دخولك لمتابعة أختامك ومكافآتك</p>
            <button className="primary" onClick={onLogin}>
              تسجيل الدخول
            </button>
          </>
        )}
      </section>
      <details className="account-info-card loyalty-terms" open={showTerms}>
        <summary>الشروط والأحكام</summary>
        <ul>
          {terms.map((term) => (
            <li key={term}>{term}</li>
          ))}
        </ul>
      </details>
    </>
  );
}
