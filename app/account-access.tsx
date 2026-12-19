"use client";

import { useId, useState } from "react";
import { Mail } from "lucide-react";
import { cleanContact, contactErrors, latinDigits, type AccountSession } from "./account-session";

export type AccountProps = {
  session: AccountSession;
  onSession: (next: AccountSession) => void;
};

export function PersonalData({ session, onSession, booking = false }: AccountProps & { booking?: boolean }) {
  const [draft, setDraft] = useState(session);
  const [submitted, setSubmitted] = useState(false);
  const [saved, setSaved] = useState(false);
  const errors = contactErrors(draft);
  const id = useId();
  function update(changes: Partial<AccountSession>) {
    setDraft({ ...draft, ...changes });
    setSaved(false);
  }
  return (
    <form
      className="account-fields"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(true);
        const invalid = errors.name ? "name" : errors.phone ? "phone" : null;
        if (invalid) {
          event.currentTarget.querySelector<HTMLInputElement>(`input[name="${invalid}"]`)?.focus();
          return;
        }
        if (!event.currentTarget.reportValidity()) return;
        const profile = { ...draft, ...cleanContact(draft), email: draft.email.trim() };
        setDraft(profile);
        onSession(profile);
        setSaved(true);
      }}
    >
      {!booking && <p>أضف اسمك ورقم جوالك هنا أو عند أول حجز. تُحفظ البيانات لهذه الجلسة التجريبية فقط.</p>}
      {(["name", "phone"] as const).map((field) => {
        const error = submitted && errors[field];
        const phone = field === "phone";
        return (
          <div className="account-field" key={field}>
            <label htmlFor={id + field}>{phone ? "رقم الجوال" : "الاسم الكامل"}</label>
            <input
              id={id + field}
              name={field}
              type={phone ? "tel" : "text"}
              autoComplete={phone ? "tel" : "name"}
              autoFocus={booking && !phone}
              dir={phone ? "ltr" : "auto"}
              required
              maxLength={phone ? 30 : 100}
              placeholder={phone ? "05XXXXXXXX" : undefined}
              value={draft[field]}
              aria-invalid={!!error}
              aria-describedby={error ? id + field + "-error" : undefined}
              onChange={(event) => update({ [field]: event.target.value })}
            />
            {error && (
              <small id={id + field + "-error"} role="alert">
                {error}
              </small>
            )}
          </div>
        );
      })}
      {!booking && (
        <>
          <label>
            {session.method === "email" ? "بريد تسجيل الدخول" : "البريد الإلكتروني (اختياري)"}
            <input
              type="email"
              dir="ltr"
              autoComplete="email"
              readOnly={session.method === "email"}
              value={draft.email}
              onChange={(e) => update({ email: e.target.value })}
            />
          </label>
          <fieldset className="account-gender">
            <legend>الجنس (اختياري)</legend>
            <div className="filter-row account-gender-options">
              {(
                [
                  { value: "male", label: "ذكر" },
                  { value: "female", label: "أنثى" },
                ] as const
              ).map(({ value, label }) => (
                <button
                  type="button"
                  key={value}
                  aria-pressed={draft.gender === value}
                  className={draft.gender === value ? "active" : ""}
                  onClick={() => update({ gender: draft.gender === value ? "" : value })}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
        </>
      )}
      <button className="primary" type="submit">
        {booking ? "حفظ ومتابعة" : "حفظ التعديلات"}
      </button>
      {saved && <p role="status">تم حفظ بياناتك لهذه الجلسة التجريبية.</p>}
    </form>
  );
}

// A local walkthrough for the static build. Never request provider credentials or real OTPs.
export function LoginMethods({ session, onSession, booking = false }: AccountProps & { booking?: boolean }) {
  const [email, setEmail] = useState(session.email);
  const [step, setStep] = useState<"choose" | "email" | "code">("choose");
  const [code, setCode] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [demoCode, setDemoCode] = useState("");
  const id = useId();

  if (session.method) return <p role="status">أنت مسجّل الدخول في النسخة التجريبية.</p>;
  return (
    <div className="shared-login">
      {!booking && (
        <h2>
          {step === "choose"
            ? "اختر طريقة تسجيل الدخول"
            : step === "email"
              ? "أدخل بريدك الإلكتروني"
              : "أدخل رمز التحقق"}
        </h2>
      )}
      {step === "choose" ? (
        <div className="booking-login-methods" role="group" aria-label="طريقة تسجيل الدخول">
          <button
            className="primary login-apple"
            type="button"
            onClick={() => onSession({ ...session, method: "apple" })}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M17.1 0c.2 1.5-.5 3-1.4 4.1-1 1.1-2.5 1.9-3.9 1.8-.2-1.5.5-3 1.4-4C14.1.9 15.7.1 17.1 0ZM21.7 8.2a5.1 5.1 0 0 0-2.6 4.5c0 3.2 2.8 4.3 3 4.4-.4 1.3-1 2.5-1.8 3.7-1.1 1.7-2.2 3.2-3.9 3.2-1.5 0-2.1-1-4.1-1s-2.6 1-4.1 1c-1.6 0-2.8-1.6-4-3.3C2.1 17.6.4 12 2.7 8.6a6.1 6.1 0 0 1 5.2-3c1.6 0 3.3 1.1 4.2 1.1s3-1.3 4.9-1.1c.8 0 3.1.3 4.7 2.6Z" />
            </svg>
            المتابعة باستخدام Apple
          </button>
          <button
            className="secondary"
            type="button"
            onClick={() => onSession({ ...session, method: "google" })}
          >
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
          <button className="secondary" type="button" onClick={() => setStep("email")}>
            <Mail size={20} aria-hidden="true" /> المتابعة بالبريد الإلكتروني
          </button>
        </div>
      ) : step === "email" ? (
        <form
          key="email"
          className="account-fields"
          onSubmit={(event) => {
            event.preventDefault();
            setDemoCode(String(Math.floor(100000 + Math.random() * 900000)));
            setCode("");
            setInvalid(false);
            setStep("code");
          }}
        >
          <label>
            البريد الإلكتروني
            <input
              type="email"
              dir="ltr"
              autoComplete="email"
              autoFocus
              required
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <button className="primary">متابعة برمز تحقق</button>
          <button type="button" className="text-button" onClick={() => setStep("choose")}>
            تغيير طريقة الدخول
          </button>
        </form>
      ) : (
        <form
          key="code"
          className="account-fields"
          onSubmit={(event) => {
            event.preventDefault();
            if (latinDigits(code) !== demoCode) {
              setInvalid(true);
              return;
            }
            onSession({ ...session, method: "email", email: email.trim() });
          }}
        >
          <p dir="ltr" className="login-address">
            {email}
          </p>
          <p role="status" id={id + "-hint"}>
            رمز التحقق التجريبي <strong dir="ltr">{demoCode}</strong>
          </p>
          <label>
            رمز التحقق
            <input
              dir="ltr"
              inputMode="numeric"
              autoComplete="off"
              autoFocus
              required
              maxLength={6}
              aria-invalid={invalid}
              aria-describedby={id + "-hint"}
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setInvalid(false);
              }}
            />
          </label>
          {invalid && <small role="alert">الرمز غير صحيح. أدخل الرمز التجريبي أعلاه.</small>}
          <button className="primary">تسجيل الدخول</button>
          <button className="text-button" type="button" onClick={() => setStep("email")}>
            تعديل البريد الإلكتروني
          </button>
        </form>
      )}
      <p className="login-demo-note">تجربة فقط. لن نفتح حسابك الفعلي أو نرسل بريدًا.</p>
    </div>
  );
}
