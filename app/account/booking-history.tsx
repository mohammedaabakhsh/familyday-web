import { CalendarDays } from "lucide-react";
import type { Member, Reservation } from "./member";
import { ReservationCard } from "./reservation-card";

export function BookingHistory({
  member,
  bookingTab,
  onTabChange,
  onLogin,
  browseAll,
}: {
  member: Member | null;
  bookingTab: Reservation["status"];
  onTabChange: (status: Reservation["status"]) => void;
  onLogin: () => void;
  browseAll: () => void;
}) {
  const historyItems = member?.reservations.filter((item) => item.status === bookingTab) ?? [];
  return (
    <>
      <div className="filter-row booking-history-tabs" role="group" aria-label="حجوزاتي">
        {(
          [
            { id: "upcoming", label: "القادمة" },
            { id: "past", label: "السابقة" },
            { id: "cancelled", label: "الملغاة" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            className={bookingTab === item.id ? "active" : ""}
            aria-pressed={bookingTab === item.id}
            onClick={() => onTabChange(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {!member ? (
        <div className="empty-state">
          <CalendarDays size={42} />
          <h2>سجّل دخولك لاستعراض حجوزاتك</h2>
          <button className="primary" onClick={onLogin}>
            تسجيل الدخول
          </button>
        </div>
      ) : historyItems.length ? (
        historyItems.map((item) => <ReservationCard key={item.id} booking={item} member={member} />)
      ) : (
        <div className="empty-state">
          <CalendarDays size={42} />
          <h1>
            {bookingTab === "upcoming"
              ? "لا توجد حجوزات قادمة"
              : bookingTab === "past"
                ? "لا توجد حجوزات سابقة"
                : "لا توجد حجوزات ملغاة"}
          </h1>
          <p>
            {bookingTab === "upcoming"
              ? "تظهر هنا حجوزاتك القادمة."
              : bookingTab === "past"
                ? "تظهر هنا إقاماتك السابقة."
                : "تظهر هنا الحجوزات التي تم إلغاؤها."}
          </p>
          {bookingTab === "upcoming" && (
            <button className="primary" onClick={browseAll}>
              استعرض الأماكن
            </button>
          )}
        </div>
      )}
    </>
  );
}
