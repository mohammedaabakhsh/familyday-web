import { useContext } from "react";
import { Check, Gift } from "lucide-react";
import { MemberContext } from "./member";

import { loyaltyHeadline, loyaltyReward, stampGoal, stamps, terms } from "./loyalty-policy";

export function Loyalty({ showTerms, onLogin }: { showTerms: boolean; onLogin: () => void }) {
  const member = useContext(MemberContext);
  const earned = member?.loyalty.stamps ?? 0;
  const ready = !!member?.loyalty.rewards;
  return (
    <>
      <section className="account-info-card loyalty-info">
        <Gift size={38} />
        <h2>بطاقة ولاء يوم العائلة</h2>
        <p>
          {loyaltyHeadline}… {loyaltyReward}
        </p>
        <div className="loyalty-stamps" aria-hidden="true">
          {stamps.map((n) => (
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
              الأختام المكتسبة {earned} من {stampGoal} · المتبقي {Math.max(0, stampGoal - earned)}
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
