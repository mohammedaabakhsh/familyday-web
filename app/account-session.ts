import { useState } from "react";

// Preview state only. It cannot authorize bookings or access to any server data.
export type AccountSession = {
  method: "apple" | "google" | "email" | null;
  name: string;
  phone: string;
  email: string;
  gender: "male" | "female" | "";
};

const EMPTY: AccountSession = { method: null, name: "", phone: "", email: "", gender: "" };
const KEY = "familyday-demo-account-v1";

export function latinDigits(value: string) {
  return value.replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) - (d >= "۰" ? 0x6f0 : 0x660)));
}

export function cleanContact({ name, phone }: AccountSession) {
  return {
    name: name.trim().replace(/\s+/gu, " "),
    phone: latinDigits(phone)
      .replace(/[\s()-]/g, "")
      .replace(/^00/, "+")
      .replace(/^966/, "+966"),
  };
}

export function contactErrors(session: AccountSession) {
  const { name, phone } = cleanContact(session);
  const validPhone = phone.startsWith("+966")
    ? /^\+9665\d{8}$/.test(phone)
    : /^(05\d{8}|\+[1-9]\d{7,14})$/.test(phone);
  return {
    name: /\p{L}/u.test(name) ? "" : "أدخل اسمك الكامل",
    phone: validPhone ? "" : "أدخل رقم جوال يبدأ بـ 05 أو برمز الدولة",
  };
}

export function hasContact(session: AccountSession) {
  const errors = contactErrors(session);
  return !errors.name && !errors.phone;
}

function readAccount(): AccountSession {
  if (typeof window === "undefined") return EMPTY;
  try {
    const data = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    if (
      data &&
      [null, "apple", "google", "email"].includes(data.method) &&
      ["", "male", "female"].includes(data.gender) &&
      [data.name, data.phone, data.email].every((value) => typeof value === "string")
    )
      return data;
  } catch {
    // Storage is optional in private browsing.
  }
  return EMPTY;
}

export function useDemoAccount() {
  const [session, setSession] = useState(readAccount);
  function save(next: AccountSession) {
    setSession(next);
    try {
      if (next === EMPTY) sessionStorage.removeItem(KEY);
      else sessionStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // The in-memory profile still works until refresh.
    }
  }
  return { session, save, logout: () => save(EMPTY) };
}
