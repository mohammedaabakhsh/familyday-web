"use client";

import { formatNumber, dateLabel } from "./format";
import { useEffect, useState } from "react";
import { CalendarDays, Tag, X } from "lucide-react";
import { arSA } from "date-fns/locale";
import type { DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar";
import { Sheet, SheetContent, SheetTitle, SheetDescription, SheetClose } from "@/components/ui/sheet";
import { bookingOffersFor, calendarNightlyPrice, getResortPrice, nightCountLabel } from "./resort-pricing";
import {
  EXTENSION_HOURLY_RATE,
  MAX_EXTENSION_HOURS,
  RESORT_OFFERS,
  getResortOffer,
  isOfferDay,
  nextStayDate,
  normalizeExtensionHours,
  offerCheckoutLabel,
} from "./resort-offers";
import { ResortPriceAction } from "./resort-price";
import { dateKey, parseDate, pickNightlyDate, todayInJeddah } from "./booking-dates";
import type { DateField } from "./booking-navigation";
import {
  loadAvailability,
  loadCabinCalendar,
  getStayAvailability,
  type AvailabilityResult,
  type CabinCalendarResult,
} from "./availability";

const emptyCalendar: CabinCalendarResult = { connection: "not_configured", days: [] };

type Props = {
  cabinId: string;
  cabinName: string;
  from: string;
  to: string;
  offerId?: string | null;
  extensionHours?: number;
  initialField?: DateField;
  confirmLabel: string;
  onConfirm: (from: string, to: string, offerId: string | null, extensionHours: number) => void;
};

type BookingOffer = (typeof RESORT_OFFERS)[number] | ReturnType<typeof bookingOffersFor>[number];

function OfferPicker({
  plans,
  offer,
  onSelect,
}: {
  plans: BookingOffer[];
  offer: BookingOffer | null;
  onSelect: (plan: BookingOffer | null) => boolean;
}) {
  const [open, setOpen] = useState(false);
  const choose = (plan: BookingOffer | null) => {
    if (onSelect(plan)) setOpen(false);
  };
  return (
    <div className="pilot-offers">
      <button
        type="button"
        className="secondary pilot-offers-toggle"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <Tag size={18} />
        استعراض العروض{offer && <small>· {offer.title}</small>}
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="pilot-offers-sheet" showCloseButton={false} dir="rtl">
          <div className="sheet-handle" />
          <SheetClose asChild>
            <button className="sheet-close icon-button" aria-label="إغلاق العروض">
              <X size={23} />
            </button>
          </SheetClose>
          <SheetTitle>العروض المتاحة</SheetTitle>
          <SheetDescription>اختر عرضًا لمعاينة الأسعار</SheetDescription>
          <div className="pilot-offers-content">
            {plans.map((plan) => (
              <button
                key={plan.id}
                type="button"
                className="pilot-offer-card"
                aria-pressed={offer?.id === plan.id}
                onClick={() => choose(plan)}
              >
                <span>
                  <strong>{plan.title}</strong>
                  <b>خصم {plan.discount}٪</b>
                </span>
                <small>
                  {plan.daysLabel} · {plan.timeLabel}
                </small>
                {plan.shortStay && <small>إقامة واحدة · تمديد اختياري حسب التوفر</small>}
              </button>
            ))}
            <button
              type="button"
              className="pilot-offer-card"
              aria-pressed={!offer}
              onClick={() => choose(null)}
            >
              <span>
                <strong>بدون عرض</strong>
              </span>
              <small>متابعة بالسعر الأساسي</small>
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function shortRange(arrival?: Date): DateRange | undefined {
  return arrival ? { from: arrival, to: parseDate(nextStayDate(dateKey(arrival))) } : undefined;
}

function useCabinCalendar(cabinId: string, month: Date) {
  const monthKey = dateKey(new Date(month.getFullYear(), month.getMonth(), 1));
  const key = `${cabinId}:${monthKey}`;
  const [calendar, setCalendar] = useState<{ key: string; result: CabinCalendarResult } | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    loadCabinCalendar({ cabinId, month: monthKey }, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setCalendar({ key, result });
      })
      .catch(() => {
        if (!controller.signal.aborted) setCalendar({ key, result: { connection: "error", days: [] } });
      });
    return () => controller.abort();
  }, [cabinId, monthKey, key]);
  return calendar?.key === key ? calendar.result : emptyCalendar;
}

function useRangeAvailability(
  cabinId: string,
  arrival: string,
  departure: string,
  departureTime: string,
  enabled: boolean,
) {
  const [check, setCheck] = useState<{ key: string; result: AvailabilityResult } | null>(null);
  const key = `${cabinId}:${arrival}:${departure}:${departureTime}`;
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    loadAvailability({ arrival, departure, cabinId, arrivalTime: "16:00", departureTime }, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setCheck({ key, result });
      })
      .catch(() => {
        if (!controller.signal.aborted) setCheck({ key, result: { connection: "error", stays: [] } });
      });
    return () => controller.abort();
  }, [enabled, arrival, departure, departureTime, cabinId, key]);
  return enabled && check?.key === key ? check.result : null;
}

// Reopening the calendar starts a fresh draft, including when the review field changes.
export default function ResortDates(props: Props) {
  const key = [
    props.cabinId,
    props.from,
    props.to,
    props.offerId,
    props.extensionHours,
    props.initialField,
  ].join(":");
  return <DateSelection key={key} {...props} />;
}

function DateSelection({
  cabinId,
  cabinName,
  from,
  to,
  offerId = null,
  extensionHours = 0,
  initialField,
  confirmLabel,
  onConfirm,
}: Props) {
  const today = todayInJeddah();
  const todayKey = dateKey(today);
  const otherPlans = bookingOffersFor(cabinId);
  const plans = otherPlans.length ? otherPlans : RESORT_OFFERS;
  const [offer, setOffer] = useState<BookingOffer | null>(
    () => plans.find((plan) => plan.id === offerId) ?? null,
  );
  const [extraHours, setExtraHours] = useState(() =>
    offer?.shortStay ? normalizeExtensionHours(extensionHours) : 0,
  );
  const [range, setRange] = useState<DateRange | undefined>(() => {
    if (!from || from < todayKey) return undefined;
    const arrival = parseDate(from);
    if (offer?.shortStay) return isOfferDay(arrival, undefined, offer) ? shortRange(arrival) : undefined;
    return to > from ? { from: arrival, to: parseDate(to) } : undefined;
  });
  const [editing, setEditing] = useState<DateField | null>(() =>
    initialField === "departure" && (!range?.from || offer?.shortStay) ? "arrival" : (initialField ?? null),
  );
  const [month, setMonth] = useState(() => (editing === "departure" ? range?.to : range?.from) ?? today);
  const arrival = range?.from ? dateKey(range.from) : "";
  const departure = range?.to ? dateKey(range.to) : "";
  const complete = arrival >= todayKey && departure > arrival;

  function selectOffer(next: BookingOffer | null) {
    if (next?.id === offer?.id) return true;
    if (next?.shortStay) {
      if (
        complete &&
        departure !== nextStayDate(arrival) &&
        !window.confirm("عرض 10 ساعات لإقامة واحدة. هل تريد تغيير مدة الإقامة؟")
      )
        return false;
      // A short stay picks its own checkout. Nightly offers keep the active field.
      setEditing(null);
      const day = range?.from;
      if (day) setMonth(day);
      setRange(day && isOfferDay(day, undefined, next) ? shortRange(day) : undefined);
    }
    setOffer(next);
    setExtraHours(0);
    return true;
  }
  function editField(field: DateField) {
    setEditing(field);
    const day = field === "arrival" ? range?.from : (range?.to ?? range?.from);
    if (day) setMonth(day);
  }
  function selectDay(day: Date) {
    if (offer?.shortStay) {
      setRange(shortRange(day));
      setEditing(null);
    } else {
      const next = pickNightlyDate(range, editing, day);
      setRange(next);
      setEditing(next.to ? null : "departure");
    }
  }
  const resortOfferId = getResortOffer(offer?.id, cabinId)?.id;
  const otherOfferId = otherPlans.length ? (offer?.id ?? null) : undefined;
  const price = complete
    ? getResortPrice(
        arrival,
        departure,
        [],
        {},
        { cabinId, offerId: resortOfferId, otherOfferId, extensionHours: extraHours },
      )
    : null;
  const offerIssue = price?.offerIssue;
  const days = useCabinCalendar(cabinId, month);
  const departureTime = offer?.shortStay ? `${String(2 + extraHours).padStart(2, "0")}:00` : "12:00";
  const result = useRangeAvailability(cabinId, arrival, departure, departureTime, complete && !offerIssue);
  const status = result ? getStayAvailability(cabinId, result) : "unknown";
  const blocked = status === "unavailable";
  const rateChanged =
    offer?.id !== (offerId ?? undefined) ||
    (offer?.shortStay && extraHours !== normalizeExtensionHours(extensionHours));
  const canConfirm = (!editing || rateChanged) && result && result.connection !== "error" && !blocked;
  const dayStatus = (d: Date) =>
    days.connection === "connected"
      ? (days.days.find((day) => day.date === dateKey(d))?.status ?? "unknown")
      : "unknown";
  const isDiscountDay = (d: Date) => !!offer && isOfferDay(d, undefined, offer);
  const sharedCalendar = {
    dayPrice: (d: Date) => {
      if (dateKey(d) < todayKey || dayStatus(d) === "unavailable") return null;
      const amount = calendarNightlyPrice(cabinId, dateKey(d), resortOfferId, otherOfferId);
      return amount === null ? null : `${formatNumber(amount)} ر.س`;
    },
    dir: "rtl" as const,
    month,
    onMonthChange: setMonth,
    startMonth: today,
    locale: arSA,
    numerals: "latn" as const,
    showOutsideDays: false,
    modifiers: {
      available: (d: Date) => dayStatus(d) === "available",
      unavailable: (d: Date) => dayStatus(d) === "unavailable",
      outsideOffer: (d: Date) => !!offer && !isDiscountDay(d),
    },
    modifiersClassNames: {
      available: "resort-day-available",
      unavailable: "resort-day-unavailable",
      outsideOffer: "resort-offer-day-outside",
    },
    formatters: {
      formatDay: (d: Date) => formatNumber(d.getDate()),
      formatCaption: (d: Date) =>
        d.toLocaleDateString("ar-SA-u-ca-gregory-nu-latn", { month: "long", year: "numeric" }),
    },
    labels: {
      labelNext: () => "الشهر التالي",
      labelPrevious: () => "الشهر السابق",
      labelNav: () => "التنقل بين الأشهر",
      labelDayButton: (d: Date) => {
        const date = d.toLocaleDateString("ar-SA-u-ca-gregory-nu-latn", {
          weekday: "long",
          day: "numeric",
          month: "long",
        });
        const plan = offer && !isDiscountDay(d) ? "، خارج أيام العرض" : "";
        const availability =
          dayStatus(d) === "available"
            ? "، ليلة متاحة"
            : dayStatus(d) === "unavailable"
              ? "، ليلة محجوزة"
              : "";
        return date + plan + availability;
      },
    },
    className: "fd-calendar panoramic-calendar",
  };
  const title = `مواعيد ${cabinName}`;
  return (
    <section className="cabin-date-step" aria-label={title}>
      <h2>{title}</h2>
      <div className="cabin-date-form">
        <div className="sheet-date-labels cabin-date-fields">
          <button
            type="button"
            aria-label="تعديل تاريخ الوصول"
            aria-pressed={editing === "arrival"}
            onClick={() => editField("arrival")}
          >
            الوصول · 4 عصرًا<strong>{arrival ? dateLabel(arrival) : "اختر اليوم"}</strong>
          </button>
          <button
            type="button"
            aria-label="تعديل تاريخ المغادرة"
            aria-pressed={editing === "departure"}
            disabled={!range?.from || !!offer?.shortStay}
            onClick={() => editField("departure")}
          >
            المغادرة · {offerCheckoutLabel(offer, extraHours)}
            <strong>{departure ? dateLabel(departure) : "اختر اليوم"}</strong>
          </button>
        </div>
        <p className="calendar-instruction" aria-live="polite">
          {offer?.shortStay
            ? "اختر يوم الوصول لإقامة 10 ساعات"
            : !range?.from || editing === "arrival"
              ? "اختر يوم الوصول"
              : editing === "departure" || !complete
                ? "اختر يوم المغادرة"
                : `مدة الإقامة · ${nightCountLabel(price?.nights ?? 0)}`}
        </p>
        {offer?.shortStay ? (
          <Calendar
            {...sharedCalendar}
            mode="single"
            selected={range?.from}
            disabled={(d) => dateKey(d) < todayKey || !isDiscountDay(d) || dayStatus(d) === "unavailable"}
            onSelect={(_selected, day) => selectDay(day)}
          />
        ) : (
          <Calendar
            {...sharedCalendar}
            mode="range"
            min={1}
            selected={range}
            onSelect={(_value, day) => selectDay(day)}
            disabled={(d) =>
              dateKey(d) < todayKey ||
              (editing === "departure" ? dateKey(d) <= arrival : dayStatus(d) === "unavailable")
            }
          />
        )}
        <div className="date-options">
          <OfferPicker plans={plans} offer={offer} onSelect={selectOffer} />
          {offer && !offerIssue && price?.savings != null && (
            <p className="pilot-saving" role="status">
              وفّرت {formatNumber(price.savings)} ر.س مع {offer.title}
            </p>
          )}
          {offer && (
            <p className="calendar-caption">
              {offer.shortStay ? "عرض 10 ساعات من الأحد إلى الأربعاء." : `ليالي العرض: ${offer.daysLabel}.`}
            </p>
          )}
          {offer?.shortStay && (
            <label className="offer-extension">
              تمديد الإقامة{" "}
              <span>
                <span className="price-amount">{EXTENSION_HOURLY_RATE} ر.س</span> لكل ساعة · حسب التوفر
              </span>
              <select
                value={extraHours}
                onChange={(event) => setExtraHours(normalizeExtensionHours(Number(event.target.value)))}
              >
                {Array.from({ length: MAX_EXTENSION_HOURS + 1 }, (_, hours) => (
                  <option key={hours} value={hours}>
                    {hours === 0
                      ? "بدون تمديد — الخروج 2 ليلًا"
                      : `+ ${formatNumber(hours)} ${hours === 1 ? "ساعة" : "ساعات"} — ${offerCheckoutLabel(offer, hours)} (+${formatNumber(hours * EXTENSION_HOURLY_RATE)} ر.س)`}
                  </option>
                ))}
              </select>
            </label>
          )}
          {offerIssue && (
            <p className="offer-date-issue" role="status">
              {offerIssue}
            </p>
          )}
          {days.connection === "connected" && days.days.some((day) => day.status !== "unknown") && (
            <div className="calendar-legend">
              <span>
                <i className="available-dot" />
                ليلة متاحة
              </span>
              <span>
                <i className="unavailable-dot" />
                ليلة غير متاحة
              </span>
            </div>
          )}
          {status !== "unknown" && (
            <p className={"range-status " + status} role="status">
              {blocked ? "المكان غير متاح لكامل هذه المدة. اختر موعدًا آخر." : "المكان متاح لكامل مدة إقامتك"}
            </p>
          )}
          {result?.connection === "error" && (
            <p className="range-status" role="status">
              حاول اختيار الموعد مرة أخرى.
            </p>
          )}
          {range?.from && (
            <button
              className="text-button"
              onClick={() => {
                setRange(undefined);
                setEditing(null);
              }}
            >
              مسح الاختيار
            </button>
          )}
        </div>
      </div>
      <div className="sticky-action date-sticky-action">
        <div className="calendar-price-footer">
          <ResortPriceAction price={price} />
        </div>
        <button
          className="primary"
          disabled={!canConfirm}
          onClick={() => onConfirm(arrival, departure, offer?.id ?? null, offer?.shortStay ? extraHours : 0)}
        >
          <CalendarDays size={18} />
          {confirmLabel}
        </button>
      </div>
    </section>
  );
}
