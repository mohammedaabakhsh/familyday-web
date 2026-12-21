import { CalendarDays, Check, Clock3, UsersRound, X } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import { Dialog, DialogContent, DialogTitle, DialogClose, DialogTrigger } from "@/components/ui/dialog";
import { LoginMethods } from "../account/account-access";
import type { DateField } from "./booking-navigation";
import { driverRoom, getAllowedAddons } from "../services/booking-addons";
import { addonLinePrice, addonQuantity, changeAddon, type AddonSelection } from "../services/addon-selection";
import { OfferBenefits } from "../offers/offer-benefits";
import { chooseOfferGift, offerCatalog, serviceBenefits } from "../offers/offer-gifts";
import { getProperty } from "../stays/property-catalog";
import { selectedStay, selectionName } from "../stays/stays";
import { capacity } from "../stays/stay-summary";
import { dateLabel as label, formatNumber as n } from "../format";
import { ServicePrice } from "../services/addon-item";
import { VenueMapLink } from "../stays/venue-locations";
import BookingExtras from "../services/booking-extras";
import { getResortPrice, type ResortPriceContext } from "./resort-pricing";
import { BookingAmount, ResortPriceSummary } from "./resort-price";

type Props = {
  screen: "addons" | "review";
  selectedKey: string;
  extras: AddonSelection;
  setExtras: Dispatch<SetStateAction<AddonSelection>>;
  from: string;
  to: string;
  priceContext: ResortPriceContext;
  onGiftChange: (giftId: string) => void;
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
  onGiftChange,
  stayPolicy,
  onChangeStay,
  onChangeExtras,
  review,
  openDates,
}: Props) {
  const selected = selectedStay(selectedKey);
  const selectedPlace = getProperty(selected.property)!;
  const selectedName = selectionName(selectedKey);
  const { ids: addons, quantities: addonQuantities } = extras;
  const requested = getAllowedAddons(selectedPlace.id).filter((item) => addons.includes(item.id));
  const resortTotalPrice = getResortPrice(from, to, requested, addonQuantities, priceContext);
  if (!resortTotalPrice) return null;
  const {
    selectedServices,
    granted,
    covered,
    gifts,
    total: reviewTotal,
    extrasAmount: extrasSubtotal,
  } = resortTotalPrice;
  const offer = resortTotalPrice.offer?.limited;
  const allowed = getAllowedAddons(selectedPlace.id, offer?.companionId ? "both" : selectedKey);
  const catalog = offerCatalog(allowed, offer, granted);
  const reviewPartial = resortTotalPrice.unpriced.length > 0;
  const choice =
    screen === "addons" && offer?.chooseOne && gifts.length
      ? {
          selectedId: gifts[0].id,
          onSelect: (id: string) => {
            setExtras((current) => chooseOfferGift(current, offer, priceContext.giftId, id));
            onGiftChange(id);
          },
        }
      : undefined;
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
          <small>{`الخروج · ${resortTotalPrice.checkoutLabel}`}</small>
          <strong>{label(to)}</strong>
        </span>
      </button>
    </div>
  );
  const showReviewMap = screen === "review" && Boolean(selectedPlace.mapUrl);
  const summary = (
    <>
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
              {label(from)} — {label(to)}
            </button>
          )}
        </div>
      </section>
      {offer && (
        <OfferBenefits
          offer={offer}
          gifts={choice ? offer.gifts : gifts}
          choice={choice}
          savings={resortTotalPrice.savings}
          services={serviceBenefits(catalog, resortTotalPrice, addonQuantities)}
          reviewing={screen === "review"}
        />
      )}
    </>
  );
  if (screen === "addons")
    return (
      <>
        {summary}
        <h2 className="addons-page-title">أضف إلى إقامتك</h2>
        <p className="addons-intro">اختر ما يناسب إقامتك، أو تابع بدون إضافات</p>
        <BookingExtras
          venue={selectedPlace}
          catalog={catalog}
          granted={granted}
          selected={selectedServices}
          covered={covered}
          selection={extras}
          onChange={setExtras}
        />
        <div className="sticky-action">
          {selectedServices.length > 0 && (
            <div className="booking-price-action" role="status" aria-live="polite" aria-atomic="true">
              <small>مجموع الإضافات</small>
              {reviewPartial && !extrasSubtotal ? (
                <strong>قيد التحديد</strong>
              ) : (
                <>
                  <BookingAmount amount={extrasSubtotal} />
                  {reviewPartial && <small>+ سعر قيد التحديد</small>}
                </>
              )}
            </div>
          )}
          <button className="primary" onClick={review}>
            {resortTotalPrice.hasExtras ? "مراجعة الحجز" : "متابعة بدون إضافات"}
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
          {selectedServices.length ? (
            <ul className="addon-list">
              {selectedServices.map((item) => {
                const quantity = addonQuantity(item, addonQuantities);
                const price = addonLinePrice(item, addonQuantities, covered);
                const isRequest = item.id === driverRoom.id;
                return (
                  <li key={item.id}>
                    {isRequest ? (
                      <Clock3 size={17} aria-hidden="true" />
                    ) : (
                      <Check size={17} aria-hidden="true" />
                    )}
                    <span>
                      {isRequest ? `طلب ${item.title} (حسب التوفر)` : item.title}
                      {quantity > 1 && " ×\u00a0" + n(quantity)}
                    </span>
                    {price !== undefined && (
                      <span className="addon-review-price">
                        {price === 0 && item.price !== 0 ? (
                          "مشمول في الباقة"
                        ) : (
                          <ServicePrice amount={price} />
                        )}
                      </span>
                    )}
                    <button
                      type="button"
                      className="review-remove"
                      aria-label={"حذف " + item.title}
                      onClick={() => setExtras((previous) => changeAddon(previous, item, 0, granted))}
                    >
                      حذف
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p role="status">{gifts.length ? "لا توجد إضافات أخرى" : "دون إضافات"}</p>
          )}
        </section>
      </div>
      <ResortPriceSummary price={resortTotalPrice} />
      <details className="review-panel policy-preview">
        <summary>معلومات الإقامة والسياسات</summary>
        {stayPolicy.map((p) => (
          <div key={p.question}>
            <strong>{p.question}</strong>
            <p>{p.answer}</p>
          </div>
        ))}
      </details>
      <Dialog>
        <DialogContent
          className="fd-dialog booking-login-dialog"
          showCloseButton={false}
          dir="rtl"
          aria-describedby={undefined}
        >
          <DialogClose asChild>
            <button className="dialog-close icon-button" aria-label="إغلاق">
              <X size={23} />
            </button>
          </DialogClose>
          <DialogTitle>تسجيل الدخول</DialogTitle>
          <LoginMethods />
        </DialogContent>
        <div className="sticky-action review-sticky-action">
          <div className="booking-price-action" role="status">
            <small>{reviewPartial ? "المجموع الجزئي" : "الإجمالي"}</small>
            {reviewTotal === null ? <strong>حدد موعد إقامتك</strong> : <BookingAmount amount={reviewTotal} />}
          </div>
          <DialogTrigger asChild>
            <button className="primary" type="button">
              تسجيل الدخول والمتابعة
            </button>
          </DialogTrigger>
        </div>
      </Dialog>
    </>
  );
}
