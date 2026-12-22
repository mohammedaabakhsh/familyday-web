"use client";

import { formatNumber, dateLabel } from "../format";
import { useEffect, useState } from "react";
import { CalendarDays, ShoppingBasket, Tag, X } from "lucide-react";
import { addDays } from "date-fns";
import { arSA } from "date-fns/locale";
import type { DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar";
import { Sheet, SheetContent, SheetTitle, SheetDescription, SheetClose } from "@/components/ui/sheet";
import {
  plansForUnit,
  calendarNightlyPrice,
  getResortPrice,
  nightCountLabel,
  type BookingPlan,
} from "./resort-pricing";
import { isLimitedNight, offerBenefit, offerHeadline, requiredNights } from "../offers/limited-offers";
import { useOfferAvailability, useOfferCalendar } from "../offers/offer-availability";
import {
  EXTENSION_HOURLY_RATE,
  MAX_EXTENSION_HOURS,
  isOfferDay,
  nextStayDate,
  normalizeExtensionHours,
  offerCheckoutLabel,
  offerDepartureTime,
} from "../offers/resort-offers";
import { ResortPriceAction } from "./resort-price";
import { stayTimes, dateKey, parseDate, pickNightlyDate, todayInJeddah } from "./booking-dates";
import type { DateField, DateReturn } from "./booking-navigation";
import { loadAvailability, getStayAvailability, type StayAvailability } from "./availability";

type Props = {
  cabinId: string;
  cabinName: string;
  from: string;
  to: string;
  offerId?: string | null;
  extensionHours?: number;
  initialField?: DateField;
  destinationFor: (offer: string | null) => DateReturn | "addons";
  onConfirm: (from: string, to: string, offerId: string | null, extensionHours: number) => void;
};

function OfferPicker({
  cabinId,
  plans,
  offer,
  onSelect,
}: {
  cabinId: string;
  plans: BookingPlan[];
  offer: BookingPlan | null;
  onSelect: (plan: BookingPlan | null) => boolean;
}) {
  const [open, setOpen] = useState(false);
  const { isSoldOut, hasDates } = useOfferAvailability();
  const singleLimitedPlan = plans.filter((plan) => plan.limited).length === 1;
  const title = (plan: BookingPlan) => (plan.limited && singleLimitedPlan ? "عرض لفترة محدودة" : plan.title);
  const choose = (plan: BookingPlan | null) => {
    if (onSelect(plan)) setOpen(false);
  };
  return (
    <>
      <button
        type="button"
        className="secondary pilot-offers-toggle"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <span>
          <Tag size={18} />
          استعراض العروض
        </span>
        {offer && <small>· {title(offer)}</small>}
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
            {plans.map((plan) => {
              const limited = plan.limited;
              const unavailable =
                limited &&
                (!hasDates(limited) ? "انتهت المواعيد" : isSoldOut(limited, cabinId) ? "تم الحجز" : null);
              return (
                <button
                  key={plan.id}
                  type="button"
                  className="pilot-offer-card"
                  data-limited-offer={limited?.id}
                  disabled={!!unavailable}
                  aria-pressed={offer?.id === plan.id}
                  onClick={() => choose(plan)}
                >
                  <span>
                    <strong>{title(plan)}</strong>
                    <b>{unavailable ?? (limited ? offerHeadline(limited) : `خصم ${plan.discount}٪`)}</b>
                  </span>
                  <small>
                    {plan.daysLabel} · {plan.timeLabel}
                  </small>
                  {limited && <small>{offerBenefit(limited, { unitId: cabinId })}</small>}
                  {plan.shortStay && <small>إقامة واحدة · تمديد اختياري حسب التوفر</small>}
                </button>
              );
            })}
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
    </>
  );
}

function fixedDuration(plan: BookingPlan | null) {
  if (plan?.shortStay) return 1;
  if (!plan?.limited) return 0;
  const nights = requiredNights(plan.limited);
  return nights > 1 ? nights : 0;
}

function fixedRange(day: Date, nights: number): DateRange {
  return { from: day, to: addDays(day, nights) };
}

function canStartOn(day: Date, plan: BookingPlan | null) {
  if (!plan?.limited) return !plan?.shortStay || isOfferDay(day, undefined, plan);
  for (let offset = 0; offset < requiredNights(plan.limited); offset++) {
    if (!isLimitedNight(plan.limited, dateKey(addDays(day, offset)))) return false;
  }
  return true;
}

// The booking must cover the same nights in every included unit. A missing
// inventory response must not turn a paired booking into a single-unit one.
function useRangeAvailability(
  cabinId: string,
  arrival: string,
  departure: string,
  departureTime: string,
  enabled: boolean,
  companionId?: string,
) {
  type RangeStatus = "available" | "unavailable" | "not_configured" | "error";
  const { inventory } = useOfferAvailability();
  const [check, setCheck] = useState<{
    key: string;
    status: RangeStatus;
    inventory: typeof inventory;
  } | null>(null);
  const key = [cabinId, companionId, arrival, departure, departureTime].join(":");
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const units = companionId ? [cabinId, companionId] : [cabinId];
    const update = (status: RangeStatus) => {
      if (!controller.signal.aborted) setCheck({ key, status, inventory });
    };
    const checkUnit = async (id: string) => {
      const result = await loadAvailability(
        { arrival, departure, cabinId: id, arrivalTime: stayTimes.arrival, departureTime },
        controller.signal,
      );
      return result.connection === "connected" ? getStayAvailability(id, result) : result.connection;
    };
    Promise.all(units.map(checkUnit))
      .then((states) => {
        if (states.includes("unavailable")) update("unavailable");
        else if (states.every((state) => state === "not_configured")) update("not_configured");
        else update(states.every((state) => state === "available") ? "available" : "error");
      })
      .catch(() => update("error"));
    return () => controller.abort();
  }, [enabled, arrival, departure, departureTime, cabinId, companionId, key, inventory]);
  return enabled && check?.key === key && check.inventory === inventory ? check.status : null;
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
  destinationFor,
  onConfirm,
}: Props) {
  const today = todayInJeddah();
  const todayKey = dateKey(today);
  const plans = plansForUnit(cabinId);
  const [planId, setPlanId] = useState(offerId);
  const offer = plans.find((plan) => plan.id === planId) ?? null;
  const limited = offer?.limited;
  const { isSoldOut, read, hasDates } = useOfferAvailability();
  const closed = limited && !hasDates(limited);
  const soldOut = limited && isSoldOut(limited, cabinId);
  const duration = fixedDuration(offer);
  const companionId = limited?.companionId;
  const [extraHours, setExtraHours] = useState(() =>
    offer?.shortStay ? normalizeExtensionHours(extensionHours) : 0,
  );
  const [range, setRange] = useState<DateRange | undefined>(() => {
    if (!from || from < todayKey) return undefined;
    const arrival = parseDate(from);
    if (!canStartOn(arrival, offer)) return undefined;
    if (duration) return fixedRange(arrival, duration);
    return to > from ? { from: arrival, to: parseDate(to) } : undefined;
  });
  const [editing, setEditing] = useState<DateField | null>(() =>
    initialField === "departure" && (!range?.from || duration) ? "arrival" : (initialField ?? null),
  );
  const [month, setMonth] = useState(
    () =>
      (editing === "departure" ? range?.to : range?.from) ??
      (limited && limited.start > todayKey ? parseDate(limited.start) : today),
  );
  const arrival = range?.from ? dateKey(range.from) : "";
  const departure = range?.to ? dateKey(range.to) : "";
  const complete = arrival >= todayKey && departure > arrival;

  function selectOffer(next: BookingPlan | null) {
    if ((next?.id ?? null) === planId) return true;
    const nights = fixedDuration(next);
    const day = range?.from;
    if (next?.limited && (!day || !canStartOn(day, next))) {
      setEditing(null);
      setRange(undefined);
      setMonth(next.limited.start > todayKey ? parseDate(next.limited.start) : today);
    } else if (nights) {
      if (
        next?.shortStay &&
        complete &&
        departure !== nextStayDate(arrival) &&
        !window.confirm("عرض 10 ساعات لإقامة واحدة. هل تريد تغيير مدة الإقامة؟")
      )
        return false;
      setEditing(null);
      if (day) setMonth(day);
      setRange(day && canStartOn(day, next) ? fixedRange(day, nights) : undefined);
    }
    setPlanId(next?.id ?? null);
    setExtraHours(0);
    return true;
  }
  function editField(field: DateField) {
    setEditing(field);
    const day = field === "arrival" ? range?.from : (range?.to ?? range?.from);
    if (day) setMonth(day);
  }
  function selectDay(day: Date) {
    if (duration) {
      setRange(fixedRange(day, duration));
      setEditing(null);
    } else {
      const next = pickNightlyDate(range, editing, day);
      setRange(next);
      setEditing(next.to ? null : "departure");
    }
  }
  const days = useOfferCalendar(cabinId, month, companionId);
  function dayStatus(day: Date): StayAvailability {
    const key = dateKey(day);
    // A two-night offer or a range can cross the visible month boundary.
    if (
      limited &&
      (read(cabinId, key) === "unavailable" || (companionId && read(companionId, key) === "unavailable"))
    )
      return "unavailable";
    return days.connection === "connected"
      ? (days.days.find((item) => item.date === key)?.status ?? "unknown")
      : "unknown";
  }
  const isDiscountDay = (d: Date) =>
    limited ? isLimitedNight(limited, dateKey(d)) : !!offer && isOfferDay(d, undefined, offer);
  // Departure can be booked by the next guest or fall immediately after
  // the offer. Only nights in [arrival, departure) must qualify.
  function lastDeparture() {
    if (!limited || !range?.from) return null;
    let night = range.from;
    while (isDiscountDay(night) && dayStatus(night) !== "unavailable") night = addDays(night, 1);
    return dateKey(night);
  }
  const departureLimit = lastDeparture();
  const price = complete
    ? getResortPrice(
        arrival,
        departure,
        [],
        {},
        { cabinId, offerId: offer?.id ?? null, extensionHours: extraHours },
      )
    : null;
  const offerIssue =
    (planId && !offer) || closed
      ? "انتهت فترة العرض. اختر عرضًا آخر أو تابع بدون عرض."
      : soldOut
        ? "تم الحجز لجميع مواعيد العرض. اختر عرضًا آخر أو تابع بدون عرض."
        : (price?.offerIssue ??
          (complete && departureLimit && departure > departureLimit
            ? "هذا الموعد لم يعد متاحًا بالكامل. اختر موعدًا آخر."
            : null));
  const departureTime = offerDepartureTime(!!offer?.shortStay, extraHours);
  const status = useRangeAvailability(
    cabinId,
    arrival,
    departure,
    departureTime,
    complete && !offerIssue,
    companionId,
  );
  const rateChanged =
    offer?.id !== (offerId ?? undefined) ||
    (offer?.shortStay && extraHours !== normalizeExtensionHours(extensionHours));
  const destination = destinationFor(offer?.id ?? null);
  const ActionIcon = destination === "addons" ? ShoppingBasket : CalendarDays;
  const canConfirm = (!editing || rateChanged) && (status === "available" || status === "not_configured");
  function disabledDay(day: Date) {
    const key = dateKey(day);
    if (key < todayKey || soldOut || closed) return true;
    if (editing === "departure" && range?.from)
      return key <= arrival || (departureLimit !== null && key > departureLimit);
    if (!canStartOn(day, offer) || dayStatus(day) === "unavailable") return true;
    return duration === 2 && dayStatus(addDays(day, 1)) === "unavailable";
  }
  const sharedCalendar = {
    dayPrice: (d: Date) => {
      if (dateKey(d) < todayKey || dayStatus(d) === "unavailable") return null;
      const amount = calendarNightlyPrice(cabinId, dateKey(d), offer?.id ?? null, null, arrival);
      return amount === null ? null : formatNumber(amount);
    },
    disabled: disabledDay,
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
            الوصول · {stayTimes.arrivalLabel}
            <strong>{arrival ? dateLabel(arrival) : "اختر اليوم"}</strong>
          </button>
          <button
            type="button"
            aria-label="تعديل تاريخ المغادرة"
            aria-pressed={editing === "departure"}
            disabled={!range?.from || !!duration}
            onClick={() => editField("departure")}
          >
            المغادرة · {offerCheckoutLabel(offer, extraHours)}
            <strong>{departure ? dateLabel(departure) : "اختر اليوم"}</strong>
          </button>
        </div>
        <OfferPicker cabinId={cabinId} plans={plans} offer={offer} onSelect={selectOffer} />
        <p className="calendar-instruction" aria-live="polite">
          {offer?.shortStay
            ? "اختر يوم الوصول لإقامة 10 ساعات"
            : duration === 2 && (!complete || editing === "arrival")
              ? "اختر يوم الوصول لإقامة ليلتين متتاليتين"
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
            onSelect={(_selected, day) => selectDay(day)}
          />
        ) : (
          <Calendar
            {...sharedCalendar}
            mode="range"
            min={1}
            selected={range}
            onSelect={(_value, day) => selectDay(day)}
          />
        )}
        <div className="date-options">
          {offer && !offerIssue && price && price.savings > 0 && (
            <p className="pilot-saving" role="status">
              وفّرت {formatNumber(price.savings)} ر.س مع {limited ? "العرض" : offer.title}
            </p>
          )}
          {offer && (
            <p className="calendar-caption">
              {offer.shortStay ? `${offer.title} من ${offer.daysLabel}.` : `ليالي العرض: ${offer.daysLabel}.`}
              {limited && (
                <span>
                  {offerHeadline(limited)} ·{" "}
                  {offerBenefit(limited, { unitId: cabinId, quoted: !!price && !offerIssue })}
                </span>
              )}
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
                      ? `بدون تمديد — الخروج ${offerCheckoutLabel(offer)}`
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
          {(status === "unavailable" || status === "available") && (
            <p className={"range-status " + status} role="status">
              {status === "unavailable"
                ? companionId
                  ? "لا يتوفر القسمان معًا لكامل هذه المدة. اختر موعدًا آخر."
                  : "المكان غير متاح لكامل هذه المدة. اختر موعدًا آخر."
                : companionId
                  ? "القسمان متاحان معًا لكامل مدة إقامتك"
                  : "المكان متاح لكامل مدة إقامتك"}
            </p>
          )}
          {status === "error" && (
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
          <ActionIcon size={18} aria-hidden="true" />
          {destination === "addons"
            ? "اختيار الإضافات"
            : destination === "review"
              ? "حفظ الموعد والعودة للمراجعة"
              : "حفظ الموعد"}
        </button>
      </div>
    </section>
  );
}
