import { changePolicy } from "../stays/stay-policies";
import { createContext } from "react";

export type Profile = {
  name: string;
  mobile: string;
  gender: "male" | "female";
  email?: string;
  birthday?: string;
};
export type Reservation = {
  id: string;
  status: "upcoming" | "past" | "cancelled";
  venue: "resort" | "stay" | "chalet";
  place: string;
  photo: string;
  arrival: string;
  departure: string;
  paymentStatus: string;
  total: number;
  benefits: string[];
  extras: { name: string; amount: number }[];
  invoiceUrl?: string;
  changes: number;
};
export function changeAction(booking: Reservation, difference: number, now: number, policy = changePolicy) {
  if (
    booking.status !== "upcoming" ||
    booking.changes >= policy.limit ||
    !(Date.parse(booking.arrival) - now >= policy.hours * 3600000) ||
    !Number.isFinite(difference) ||
    difference < 0
  )
    return "contact";
  return difference > 0 ? "pay" : "confirm";
}

// Supply a server-authenticated snapshot and actions at the application root.
// A missing provider is a guest. Never infer identity from a URL or device storage.
export type Member = {
  id: string;
  profile: Profile | null;
  saveProfile: (data: Profile) => Promise<void>;
  favorites: string[];
  setFavorite: (key: string, saved: boolean) => Promise<void>;
  reservations: Reservation[];
  changePolicy: typeof changePolicy;
  startChange: (id: string) => void;
  loyalty: { stamps: number; rewards: number };
  redeem: () => void;
};
export const MemberContext = createContext<Member | null>(null);
