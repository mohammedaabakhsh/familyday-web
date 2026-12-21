import { Mail } from "lucide-react";
import { useContext, useState } from "react";
import { MemberContext } from "./member";

function digits(text: string) {
  return text.replace(/[٠-٩۰-۹]/g, (c) => String(c.charCodeAt(0) & 15));
}

export function PersonalData({ onLogin }: { onLogin: () => void }) {
  const member = useContext(MemberContext);
  const data = member?.profile;
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="account-fields"
      onSubmit={async (event) => {
        event.preventDefault();
        if (!member || busy) return;
        const form = new FormData(event.currentTarget);
        const value = (key: string) => String(form.get(key) ?? "").trim();
        const mobile = digits(value("mobile"))
          .replace(/[\s()-]/g, "")
          .replace(/^00966/, "+966");
        const gender = value("gender");
        if (!value("name") || !(gender === "male" || gender === "female"))
          return setStatus("أكمل البيانات المطلوبة");
        if (
          !/^(?:05\d{8}|\+[1-9]\d{7,14})$/.test(mobile) ||
          (mobile.startsWith("+966") && !/^\+9665\d{8}$/.test(mobile))
        )
          return setStatus("أدخل رقم جوال صحيحًا مثل 05XXXXXXXX");
        setBusy(true);
        setStatus("");
        try {
          await member.saveProfile({
            name: value("name"),
            mobile,
            gender,
            email: value("email") || undefined,
            birthday: value("birthday") || undefined,
          });
          setStatus("تم حفظ البيانات");
        } catch {
          setStatus("تعذّر حفظ البيانات، حاول مرة أخرى");
        } finally {
          setBusy(false);
        }
      }}
    >
      <p>
        {member
          ? data
            ? "يمكنك تعديل بيانات التواصل هنا"
            : "أكمل بياناتك لإتمام التسجيل"
          : "سجّل دخولك لعرض بياناتك الشخصية وتعديلها"}
      </p>
      <label>
        الاسم الكامل
        <input name="name" autoComplete="name" defaultValue={data?.name} required disabled={!member} />
      </label>
      <label>
        رقم الجوال
        <input
          name="mobile"
          type="tel"
          dir="ltr"
          autoComplete="tel"
          defaultValue={data?.mobile}
          placeholder="05XXXXXXXX"
          required
          disabled={!member}
        />
      </label>
      <fieldset className="account-gender" disabled={!member}>
        <legend>الجنس</legend>
        <div className="account-gender-options">
          {(["male", "female"] as const).map((g) => (
            <label key={g}>
              <input type="radio" name="gender" value={g} required defaultChecked={data?.gender === g} />
              {g === "male" ? "ذكر" : "أنثى"}
            </label>
          ))}
        </div>
      </fieldset>
      <label>
        البريد الإلكتروني (اختياري)
        <input name="email" type="email" autoComplete="email" defaultValue={data?.email} disabled={!member} />
      </label>
      <label>
        تاريخ الميلاد (اختياري)
        <input
          name="birthday"
          type="date"
          autoComplete="bday"
          max={new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Riyadh" })}
          defaultValue={data?.birthday}
          disabled={!member}
        />
      </label>
      {status && <p role="status">{status}</p>}
      {member ? (
        <button className="primary" type="submit" disabled={busy}>
          {data ? "حفظ التعديلات" : "إتمام التسجيل"}
        </button>
      ) : (
        <button className="primary" type="button" onClick={onLogin}>
          تسجيل الدخول
        </button>
      )}
    </form>
  );
}

export function LoginMethods() {
  return (
    <div className="booking-login-methods" role="group" aria-label="طريقة تسجيل الدخول">
      <button className="primary login-apple" type="button" disabled>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M17.1 0c.2 1.5-.5 3-1.4 4.1-1 1.1-2.5 1.9-3.9 1.8-.2-1.5.5-3 1.4-4C14.1.9 15.7.1 17.1 0ZM21.7 8.2a5.1 5.1 0 0 0-2.6 4.5c0 3.2 2.8 4.3 3 4.4-.4 1.3-1 2.5-1.8 3.7-1.1 1.7-2.2 3.2-3.9 3.2-1.5 0-2.1-1-4.1-1s-2.6 1-4.1 1c-1.6 0-2.8-1.6-4-3.3C2.1 17.6.4 12 2.7 8.6a6.1 6.1 0 0 1 5.2-3c1.6 0 3.3 1.1 4.2 1.1s3-1.3 4.9-1.1c.8 0 3.1.3 4.7 2.6Z" />
        </svg>
        المتابعة باستخدام Apple
      </button>
      <button className="secondary" type="button" disabled>
        <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.8c2.3-2.1 3.6-5.1 3.6-8.8Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.8-3a7.1 7.1 0 0 1-4.1 1.2c-3.2 0-5.9-2.1-6.9-5H1.2v3.1A12 12 0 0 0 12 24Z"
          />
          <path fill="#FBBC05" d="M5.1 14.3a7.3 7.3 0 0 1 0-4.6V6.6H1.2a12 12 0 0 0 0 10.8Z" />
          <path
            fill="#EA4335"
            d="M12 4.7c1.8 0 3.4.6 4.6 1.8L20 3.1A11.7 11.7 0 0 0 12 0 12 12 0 0 0 1.2 6.6l3.9 3.1a7.3 7.3 0 0 1 6.9-5Z"
          />
        </svg>
        المتابعة باستخدام Google
      </button>
      <button className="secondary" type="button" disabled>
        <Mail size={20} aria-hidden="true" /> المتابعة بالبريد الإلكتروني
      </button>
    </div>
  );
}
