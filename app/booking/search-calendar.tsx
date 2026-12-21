import { useState } from "react";
import { X } from "lucide-react";
import { arSA } from "date-fns/locale";
import type { DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar";
import { Sheet, SheetContent, SheetTitle, SheetDescription, SheetClose } from "@/components/ui/sheet";
import { dateKey, parseDate, pickNightlyDate, todayInJeddah } from "./booking-dates";
import type { DateField } from "./booking-navigation";
import { dateLabel, formatNumber } from "../format";
import { getProperty } from "../stays/property-catalog";

type Props = {
  from: string;
  to: string;
  field?: DateField;
  venue?: string;
  onClose: () => void;
  onConfirm: (from: string, to: string) => void;
};
export function SearchCalendar({ from, to, field, venue, onClose, onConfirm }: Props) {
  const [range, setRange] = useState<DateRange | undefined>(() =>
    from && to ? { from: parseDate(from), to: parseDate(to) } : undefined,
  );
  const [active, setActive] = useState<DateField | null>(range ? (field ?? null) : "arrival");
  const [month, setMonth] = useState(
    () => (field === "departure" ? range?.to : range?.from) ?? todayInJeddah(),
  );
  const place = venue ? getProperty(venue) : undefined;
  const [trigger] = useState(() => document.activeElement);
  function edit(field: DateField) {
    setActive(field);
    const day = field === "departure" ? (range?.to ?? range?.from) : range?.from;
    if (day) setMonth(day);
  }
  function select(day: Date) {
    const next = pickNightlyDate(range, active, day);
    setRange(next);
    setActive(next.to ? null : "departure");
  }
  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent
        side="bottom"
        className="date-sheet"
        showCloseButton={false}
        dir="rtl"
        onCloseAutoFocus={(event) => {
          if (trigger instanceof HTMLElement && trigger.isConnected) {
            event.preventDefault();
            trigger.focus({ preventScroll: true });
          }
        }}
      >
        <div className="sheet-handle" />
        <SheetClose asChild>
          <button className="sheet-close icon-button" aria-label="إغلاق التقويم">
            <X size={23} />
          </button>
        </SheetClose>
        <SheetTitle>حدد موعد إقامتك</SheetTitle>
        <SheetDescription>{place ? place.name : "كل وجهات يوم العائلة"}</SheetDescription>
        <div className="sheet-scroll">
          <div className="sheet-date-labels cabin-date-fields">
            <button
              type="button"
              aria-label="تعديل تاريخ الوصول"
              aria-pressed={active === "arrival"}
              onClick={() => edit("arrival")}
            >
              الوصول<strong>{range?.from ? dateLabel(dateKey(range.from)) : "اختر اليوم"}</strong>
            </button>
            <button
              type="button"
              aria-label="تعديل تاريخ المغادرة"
              aria-pressed={active === "departure"}
              disabled={!range?.from}
              onClick={() => edit("departure")}
            >
              المغادرة<strong>{range?.to ? dateLabel(dateKey(range.to)) : "اختر اليوم"}</strong>
            </button>
          </div>

          <Calendar
            dir="rtl"
            mode="range"
            min={1}
            selected={range}
            onSelect={(_, day) => select(day)}
            month={month}
            onMonthChange={setMonth}
            locale={arSA}
            numerals="latn"
            startMonth={todayInJeddah()}
            disabled={
              active === "departure" && range?.from
                ? [{ before: range.from }, range.from]
                : { before: todayInJeddah() }
            }
            formatters={{
              formatDay: (d) => formatNumber(d.getDate()),
              formatCaption: (d) =>
                d.toLocaleDateString("ar-SA-u-ca-gregory-nu-latn", { month: "long", year: "numeric" }),
            }}
            labels={{
              labelNext: () => "الشهر التالي",
              labelPrevious: () => "الشهر السابق",
              labelNav: () => "التنقل بين الأشهر",
            }}
            className="fd-calendar"
          />
        </div>
        <button
          className="primary"
          disabled={!range?.from || !range.to || dateKey(range.to) <= dateKey(range.from)}
          onClick={() => {
            if (range?.from && range.to) onConfirm(dateKey(range.from), dateKey(range.to));
          }}
        >
          {venue ? "تأكيد التواريخ" : "عرض الأماكن المتاحة"}
        </button>
      </SheetContent>
    </Sheet>
  );
}
