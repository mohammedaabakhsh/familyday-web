import { CalendarDays, Waves, Check, UsersRound, X } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { useState, useRef, type Dispatch, type SetStateAction } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog";
import { LoginMethods, PersonalData, type AccountProps } from "./account-access";
import { hasContact } from "./account-session";
import type { DateField } from "./booking-navigation";
import { getAllowedAddons } from "./booking-addons";
import {
  addonLinePrice,
  addonQuantity,
  changeAddon,
  includedUnits,
  type AddonSelection,
} from "./addon-selection";
import { getProperty } from "./property-catalog";
import { selectedStay, selectionName } from "./stays";
import { capacity } from "./stay-summary";
import { dateLabel as label, formatNumber as n } from "./format";
import { VenueMapLink } from "./venue-locations";
import ResortAddons from "./resort-addons";
import AddonItem from "./addon-item";
import { getResortPrice, type ResortPriceContext } from "./resort-pricing";
import { ResortPriceSummary } from "./resort-price";

type Props = AccountProps & {
  screen: "addons" | "review";
  selectedKey: string;
  extras: AddonSelection;
  setExtras: Dispatch<SetStateAction<AddonSelection>>;
  from: string;
  to: string;
  priceContext: ResortPriceContext;
  stayPolicy: { question: string; answer: string }[];
  onChangeStay: () => void;
  onChangeExtras: () => void;
  review: () => void;
  openDates: (field?: DateField) => void;
};
export function BookingCheckout({
  screen,
  selectedKey,
  extras,
  setExtras,
  from,
  to,
  priceContext,
  stayPolicy,
  session,
  onSession,
  onChangeStay,
  onChangeExtras,
  review,
  openDates,
}: Props) {
  const [accessOpen, setAccessOpen] = useState(false);
  const contactHeading = useRef<HTMLHeadingElement>(null);
  const continueButton = useRef<HTMLButtonElement>(null);
  const contactReady = !!session.method && hasContact(session);
  const selected = selectedStay(selectedKey);
  const selectedPlace = getProperty(selected.property)!;
  const selectedName = selectionName(selectedKey);
  const hasDates = !!from && !!to;
  const { ids: addons, quantities: addonQuantities } = extras;
  const allowed = getAllowedAddons(selectedPlace.id, selectedKey);
  const selectedServices = allowed.filter((item) => addons.includes(item.id));
  const activeAddons = selectedServices.map((item) => item.id);
  const covered = includedUnits(selectedServices, addonQuantities);
  const extrasSubtotal = selectedServices.reduce(
    (sum, item) => sum + (addonLinePrice(item, addonQuantities, covered) ?? 0),
    0,
  );
  const resortTotalPrice = getResortPrice(from, to, selectedServices, addonQuantities, priceContext);
  const reviewTotal = resortTotalPrice?.total ?? null;
  const reviewPartial = selectedServices.some((item) => item.price === undefined);
  function toggleAddon(id: string) {
    const item = allowed.find((addon) => addon.id === id);
    if (item) setExtras((previous) => changeAddon(previous, item, previous.ids.includes(id) ? 0 : 1));
  }
  const dates = (
    <div className="date-fields">
      <button onClick={() => openDates("arrival")} aria-label="اختيار تاريخ الوصول">
        <CalendarDays size={21} />
        <span>
          <small>الدخول · 4 عصرًا</small>
          <strong>{label(from)}</strong>
        </span>
      </button>
      <button onClick={() => openDates("departure")} aria-label="اختيار تاريخ المغادرة">
        <CalendarDays size={21} />
        <span>
          <small>{`الخروج · ${resortTotalPrice?.checkoutLabel ?? "12 ظهرًا"}`}</small>
          <strong>{label(to)}</strong>
        </span>
      </button>
    </div>
  );
  const showReviewMap = screen === "review" && Boolean(selectedPlace.mapUrl);
  const summary = (
    <section className="selection-summary">
      <img src={selected.images[0]} alt="" />
      <div>
        {!showReviewMap && (
          <small>
            {selectedPlace.shortName} · {selectedPlace.branch}
          </small>
        )}
        <h2>{selectedName}</h2>
        {screen === "review" && selectedPlace.id === "resort" && (
          <button className="text-button" onClick={onChangeStay}>
            تعديل الكوخ
          </button>
        )}
        {screen === "addons" && (
          <button onClick={() => openDates()} aria-label="تعديل موعد الإقامة">
            <CalendarDays size={16} />
            {hasDates ? `${label(from)} — ${label(to)}` : "تحديد موعد الإقامة"}
          </button>
        )}
      </div>
    </section>
  );
  if (screen === "addons")
    return (
      <>
        {summary}
        {selectedPlace.id === "resort" || selectedPlace.id === "chalet" ? (
          <>
            <h2 className="addons-page-title">أضف إلى إقامتك</h2>
            <p className="addons-intro">اختر ما يناسب إقامتك، أو تابع بدون إضافات</p>
            {selectedPlace.id === "resort" ? (
              <ResortAddons selection={extras} onChange={setExtras} />
            ) : (
              <section className="addon-card" aria-label="إضافات الشاليه">
                {allowed.map((item) => (
                  <AddonItem
                    key={item.id}
                    addon={item}
                    count={activeAddons.includes(item.id) ? 1 : 0}
                    covered={0}
                    onCount={(count) => setExtras((previous) => changeAddon(previous, item, count))}
                  />
                ))}
              </section>
            )}
          </>
        ) : allowed.length > 0 ? (
          <section className="addon-section">
            {allowed.map((a) => (
              <div key={a.id} className={"addon-card " + (activeAddons.includes(a.id) ? "chosen" : "")}>
                <label className="addon-choice">
                  <Checkbox checked={activeAddons.includes(a.id)} onCheckedChange={() => toggleAddon(a.id)} />
                  <span>
                    <strong>{a.title}</strong>
                    {a.price !== undefined && <small className="extra-price">{n(a.price)} ر.س</small>}
                    <small>{a.description}</small>
                  </span>
                  <Waves size={26} />
                </label>
              </div>
            ))}
          </section>
        ) : (
          <p className="browse-hint">تقدر تتابع إلى مراجعة الحجز بدون إضافات.</p>
        )}
        <div className="sticky-action">
          {selectedServices.length > 0 && (
            <div className="booking-price-action" role="status" aria-live="polite" aria-atomic="true">
              <small>مجموع الإضافات</small>
              <strong>
                {selectedServices.some((item) => item.price === undefined)
                  ? extrasSubtotal
                    ? n(extrasSubtotal) + " ر.س + سعر قيد التحديد"
                    : "قيد التحديد"
                  : n(extrasSubtotal) + " ر.س"}
              </strong>
            </div>
          )}
          <button className="primary" onClick={review}>
            {activeAddons.length ? "مراجعة الحجز" : "متابعة بدون إضافات"}
          </button>
        </div>
      </>
    );
  return (
    <>
      <div className="page-intro">
        <h1>راجع اختياراتك</h1>
        <p>المكان والموعد والإضافات في مكان واحد</p>
        {showReviewMap && <VenueMapLink place={selectedPlace} />}
      </div>
      {summary}
      <div className="review-grid">
        <section className="review-panel">
          <div className="section-heading">
            <h2>الموعد</h2>
            <button className="text-button" onClick={() => openDates()}>
              تعديل الموعد والعروض
            </button>
          </div>
          {dates}
          {selected && (
            <div className="review-spec">
              <UsersRound size={20} />
              {capacity(selected.capacity)}
            </div>
          )}
        </section>
        <section className="review-panel">
          <div className="section-heading">
            <h2>إضافاتك</h2>
            <button className="text-button" onClick={onChangeExtras}>
              تعديل الإضافات
            </button>
          </div>
          {activeAddons.length ? (
            <ul className="addon-list">
              {selectedServices.map((item) => {
                const quantity = addonQuantity(item, addonQuantities);
                const price = addonLinePrice(item, addonQuantities, covered);
                return (
                  <li key={item.id}>
                    <Check size={17} />
                    <span>
                      {item.title}
                      {quantity > 1 && " × " + n(quantity)}
                    </span>
                    {price !== undefined && (
                      <span className="addon-review-price">
                        {price === 0 ? "مشمول في الباقة" : n(price) + " ر.س"}
                      </span>
                    )}
                    <button
                      type="button"
                      className="review-remove"
                      aria-label={"حذف " + item.title}
                      onClick={() => setExtras((previous) => changeAddon(previous, item, 0))}
                    >
                      حذف
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p role="status">دون إضافات</p>
          )}
        </section>
      </div>
      {resortTotalPrice && <ResortPriceSummary price={resortTotalPrice} />}
      <details className="review-panel policy-preview">
        <summary>معلومات الإقامة والسياسات</summary>
        {stayPolicy.map((p) => (
          <div key={p.question}>
            <strong>{p.question}</strong>
            <p>{p.answer}</p>
          </div>
        ))}
      </details>
      {contactReady && (
        <section className="review-panel review-contact">
          <div className="section-heading">
            <h2 ref={contactHeading} tabIndex={-1}>
              بيانات التواصل
            </h2>
            <button type="button" className="text-button" onClick={() => setAccessOpen(true)}>
              تعديل البيانات
            </button>
          </div>
          <p>
            <bdi>{session.name}</bdi> · <bdi dir="ltr">{session.phone}</bdi>
          </p>
        </section>
      )}
      <p className="browse-hint review-confirm-note">نسخة تجريبية. لا يتم تأكيد الحجز أو الدفع هنا.</p>
      <Dialog open={accessOpen} onOpenChange={setAccessOpen}>
        <DialogContent
          className="fd-dialog booking-login-dialog"
          showCloseButton={false}
          dir="rtl"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            (contactHeading.current ?? continueButton.current)?.focus();
          }}
        >
          <DialogClose asChild>
            <button className="dialog-close icon-button" aria-label="إغلاق">
              <X size={23} />
            </button>
          </DialogClose>
          <DialogTitle>
            {!session.method ? "تسجيل الدخول" : contactReady ? "تعديل بيانات التواصل" : "أكمل بياناتك"}
          </DialogTitle>
          <DialogDescription>
            {session.method
              ? "نستخدم الاسم ورقم الجوال للتواصل معك بخصوص حجزك."
              : "ستبقى تفاصيل حجزك محفوظة أثناء تسجيل الدخول."}
          </DialogDescription>
          {session.method ? (
            <PersonalData
              booking
              session={session}
              onSession={(next) => {
                onSession(next);
                setAccessOpen(false);
              }}
            />
          ) : (
            <LoginMethods
              booking
              session={session}
              onSession={(next) => {
                onSession(next);
                if (hasContact(next)) setAccessOpen(false);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
      <div className="sticky-action review-sticky-action">
        <div className="booking-price-action" role="status">
          <small>{reviewPartial ? "المجموع الجزئي" : "الإجمالي"}</small>
          <strong>
            {reviewTotal === null ? (
              "حدد موعد إقامتك"
            ) : (
              <>
                {n(reviewTotal)} <span>ر.س</span>
              </>
            )}
          </strong>
        </div>
        <button
          className="primary"
          ref={continueButton}
          disabled={contactReady}
          onClick={() => setAccessOpen(true)}
        >
          {!session.method ? "تسجيل الدخول والمتابعة" : contactReady ? "تأكيد الحجز" : "استكمال البيانات"}
        </button>
      </div>
    </>
  );
}
