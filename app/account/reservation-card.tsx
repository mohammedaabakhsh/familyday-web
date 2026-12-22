import { whatsappLink } from "../contact-links";
import { formatAddonPrice, formatNumber } from "../format";
import { useState } from "react";
import { getProperty } from "../stays/property-catalog";
import reference from "../stays/guide-reference.json";
import { changeAction, type Member, type Reservation } from "./member";

const date = new Intl.DateTimeFormat("ar-SA-u-ca-gregory-nu-latn", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Riyadh",
});

export function ReservationCard({ booking: b, member }: { booking: Reservation; member: Member }) {
  const [now, setNow] = useState(Date.now);
  const venue = getProperty(b.venue);
  const arrival = date.format(new Date(b.arrival));
  const message = `أرغب في طلب تعديل أو إلغاء الحجز رقم ${b.id}، ${b.place}، موعد الدخول ${arrival}`;
  const canEdit = (at: number) => changeAction(b, 0, at, member.changePolicy) !== "contact";
  return (
    <article className="account-info-card reservation-card">
      <img src={b.photo} alt="" />
      <h2>{b.place}</h2>
      <p>
        رقم الحجز <bdi>{b.id}</bdi> · {{ upcoming: "قادم", past: "سابق", cancelled: "ملغى" }[b.status]}
      </p>
      <p>
        الدخول {arrival}
        <br />
        المغادرة {date.format(new Date(b.departure))}
      </p>
      <strong>
        الإجمالي {formatNumber(b.total)} ر.س · {b.paymentStatus}
      </strong>
      <details>
        <summary>تفاصيل الحجز</summary>
        {b.benefits.map((name, i) => (
          <p key={i}>{name}</p>
        ))}
        {b.extras.length ? (
          b.extras.map(({ name, amount }, i) => (
            <p key={i}>
              {name} · {formatAddonPrice(amount)}
            </p>
          ))
        ) : (
          <p>دون إضافات</p>
        )}
        {venue?.mapUrl && (
          <a className="secondary" href={venue.mapUrl} target="_blank" rel="noopener noreferrer">
            فتح الخريطة
          </a>
        )}
        {b.invoiceUrl && (
          <a className="secondary" href={b.invoiceUrl} download>
            تحميل الفاتورة
          </a>
        )}
      </details>
      {b.status === "upcoming" && (
        <>
          {canEdit(now) && (
            <button
              className="primary"
              onClick={() => {
                const at = Date.now();
                if (canEdit(at)) member.startChange(b.id);
                else setNow(at);
              }}
            >
              تعديل الحجز
            </button>
          )}
          <a
            className="secondary"
            href={whatsappLink(reference.phones[b.venue], message)}
            target="_blank"
            rel="noopener noreferrer"
          >
            تواصل معنا للتعديل أو الإلغاء
          </a>
        </>
      )}
    </article>
  );
}
