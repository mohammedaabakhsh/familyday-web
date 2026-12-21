"use client";

import { useState } from "react";
import { storageKeys } from "../storage-keys";

// Preferences are stored on this device. No analytics, marketing or notification services are enabled here.
const privacySettings = [
  { label: "ملفات تعريف الارتباط الضرورية", description: "لتذكر اختياراتك وتشغيل الموقع.", defaultOn: true },
  {
    label: "ملفات تعريف الارتباط التحليلية",
    description: "للمساعدة في تحسين تجربة الاستخدام.",
    defaultOn: false,
  },
  { label: "ملفات تعريف الارتباط التسويقية", description: "لعرض محتوى وعروض أكثر ملاءمة.", defaultOn: false },
];
const notificationSettings = [
  { label: "إشعارات الحجوزات", description: "تحديثات الحجز ومواعيد الإقامة.", defaultOn: true },
  { label: "إشعارات العروض والخصومات", description: "أحدث العروض والخصومات.", defaultOn: false },
];

export function Preferences({ privacy = false }: { privacy?: boolean }) {
  const key = privacy ? storageKeys.privacy : storageKeys.notifications;
  const settings = privacy ? privacySettings : notificationSettings;
  const [values, setValues] = useState<boolean[]>(() => {
    const defaults = settings.map((row) => row.defaultOn);
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(key) ?? "null");
      if (
        !Array.isArray(saved) ||
        saved.length !== settings.length ||
        !saved.every((value) => typeof value === "boolean")
      )
        return defaults;
      if (privacy) saved[0] = true;
      return saved;
    } catch {
      return defaults;
    }
  });
  const [feedback, setFeedback] = useState<"saved" | "error" | null>(null);
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(values));
      setFeedback("saved");
    } catch {
      setFeedback("error");
    }
  }
  return (
    <div className="account-preferences">
      <div className="account-group-card">
        {settings.map(({ label, description }, i) => (
          <label className="account-toggle-row" key={label}>
            <span>
              <strong>{label}</strong>
              <small>{description}</small>
            </span>
            <input
              type="checkbox"
              role="switch"
              checked={values[i]}
              disabled={privacy && i === 0}
              onChange={(event) => {
                const checked = event.currentTarget.checked;
                setFeedback(null);
                setValues((previous) => previous.map((value, index) => (index === i ? checked : value)));
              }}
            />
          </label>
        ))}
      </div>
      <button className="primary" onClick={save}>
        حفظ التغييرات
      </button>
      {feedback === "saved" && <p role="status">تم حفظ التفضيلات على هذا الجهاز.</p>}
      {feedback === "error" && (
        <p role="alert">تعذّر حفظ التفضيلات على هذا الجهاز. تحقق من إعدادات التخزين في المتصفح.</p>
      )}
    </div>
  );
}
