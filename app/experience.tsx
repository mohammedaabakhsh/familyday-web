"use client";
import { MemberContext } from "./account/member";
import { ReservationCard } from "./account/reservation-card";
import {
  Activity,
  useContext,
  useEffect,
  useRef,
  Component,
  lazy,
  type ReactNode,
  Suspense,
  useState,
} from "react";
import { Bell, X, CalendarDays, Heart } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog";

import { AccountMenu, AccountInfo } from "./account/account-pages";
import { HomeContent, HomeContact } from "./home";
import { PageShare } from "./page-share";
import { SiteHeader, SiteNav } from "./site-header";
import { OfferAvailabilityProvider } from "./offers/offer-availability";
import { useBooking } from "./booking/use-booking";
import { isBookingStep } from "./booking/booking-navigation";
import { StayCard, SearchResults } from "./stays/search-results";
import { stays, stayKey } from "./stays/stays";
import { getProperty } from "./stays/property-catalog";
import ResortBookingSteps from "./booking/resort-booking-steps";
import VenueLocations from "./stays/venue-locations";
import "./styles/visitor-guide.css";

const ServiceDirectory = lazy(() => import("./services/service-directory"));
const StayDetailView = lazy(() =>
  import("./stays/stay-detail-view").then((module) => ({ default: module.StayDetailView })),
);
const SearchCalendar = lazy(() =>
  import("./booking/search-calendar").then((module) => ({ default: module.SearchCalendar })),
);
const BookingCheckout = lazy(() =>
  import("./booking/booking-checkout").then((module) => ({ default: module.BookingCheckout })),
);
const ResortDates = lazy(() => import("./booking/resort-dates"));
const OffersShowcase = lazy(() => import("./offers/offers-showcase"));

// A visitor may still have the previous deployment open when a new chunk is requested.
class PageBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="empty-state">
        <h2>تعذّر عرض الصفحة</h2>
        <p>تأكد من اتصالك بالإنترنت ثم أعد تحميل الصفحة.</p>
        <button type="button" className="primary" onClick={() => window.location.reload()}>
          إعادة تحميل الصفحة
        </button>
      </div>
    );
  }
}

export default function Experience() {
  return (
    <OfferAvailabilityProvider>
      <BookingExperience />
    </OfferAvailabilityProvider>
  );
}

function BookingExperience() {
  const {
    route,
    dateRoute,
    property,
    selectedKey,
    selected,
    selectedName,
    from,
    to,
    filters,
    setFilters,
    calendar,
    setCalendar,
    dialog,
    setDialog,
    bookingInProgress,
    canSkipDate,
    serviceVenue,
    serviceSection,
    title,
    ready,
    nestedPage,
    availability,
    resortBasePrice,
    priceContext,
    stayPolicy,
    extras,
    setExtras,

    gallery,
    setGallery,
    openSelection,
    openDates,
    openDirectory,
    applyDates,
    clearSearchDates,
    browseAll,
    startSearch,
    cancelBooking,
    chooseStay,
    dateDestination,
    chooseLimited,
    setGiftIds,
    review,
    editStay,
    confirmCabinDates,
    selectResortStep,
    navigate,
    back,
  } = useBooking();
  const [bookingTab, setBookingTab] = useState<"upcoming" | "past" | "cancelled">("upcoming");

  const member = useContext(MemberContext);
  const favorites = member?.favorites ?? [];
  const pendingFavorite = useRef<string | null>(null);

  const [favoriteError, setFavoriteError] = useState(false);
  const historyItems = member?.reservations.filter((item) => item.status === bookingTab) ?? [];
  function toggleFavorite(key: string) {
    if (!member) {
      pendingFavorite.current = key;
      navigate("account-info", "favoriteLogin");
      return;
    }
    setFavoriteError(false);
    void member.setFavorite(key, !favorites.includes(key)).catch(() => setFavoriteError(true));
  }
  useEffect(() => {
    const login = route.screen === "account-info" && (route.id === "login" || route.id === "favoriteLogin");
    const profile = route.screen === "account-info" && route.id === "profile";
    if (!login && !profile) {
      pendingFavorite.current = null;
    }
    if (!member) return;
    if (!member.profile) {
      if (!profile) navigate("account-info", "profile", { replace: login });
      return;
    }
    const key = pendingFavorite.current;
    if (key) {
      pendingFavorite.current = null;
      void member.setFavorite(key, true).catch(() => setFavoriteError(true));
    }
    if (login || key) back();
  }, [route, member, back, navigate]);

  const resultPlace = route.id ? getProperty(route.id) : undefined;
  const venue = resultPlace && !resultPlace.disabled ? resultPlace.id : "all";
  const cardProps = { from, to, availability, favorites, toggleFavorite, openSelection };
  const menu = { route, property, navigate };
  const checkout = { selectedKey, from, to, priceContext, extras };
  const checkoutReady = ready && canSkipDate && (route.screen !== "review" || resortBasePrice?.giftsComplete);
  let shareAction = null;
  if (route.screen === "cabin") shareAction = <PageShare kind="cabin" id={selectedKey} />;
  if (route.screen === "offers" && route.id)
    shareAction = <PageShare kind="offer" id={route.id} key={route.id} />;
  if (route.screen === "review" && checkoutReady) shareAction = <PageShare kind="review" input={checkout} />;
  return (
    <div className={"app-shell" + (bookingInProgress ? " booking-in-progress" : "")} dir="rtl">
      <SiteHeader
        key={route.screen === "cabin" ? selectedKey : route.screen}
        {...menu}
        title={title}
        shareAction={shareAction}
        nestedPage={nestedPage}
        serviceSection={serviceSection}
        back={back}
        onNotice={() => setDialog("notifications")}
      />
      <main id="content" tabIndex={-1} className={"main-content view-" + route.screen} aria-label={title}>
        {favoriteError && <p role="alert">تعذّر تحديث المفضلة، حاول مرة أخرى</p>}
        {bookingInProgress && (
          <div className="booking-cancel-row">
            <button
              type="button"
              className="text-button booking-cancel-button"
              onClick={() => {
                if (window.confirm("هل تريد إلغاء اختيارك؟")) cancelBooking();
              }}
            >
              إلغاء الاختيار
            </button>
          </div>
        )}

        {isBookingStep(route.screen) && (
          <ResortBookingSteps
            current={route.screen}
            dateSelected={route.screen !== "cabin" && canSkipDate}
            onSelect={selectResortStep}
          />
        )}
        {dateRoute && (
          <Activity mode={route.screen === "dates" ? "visible" : "hidden"}>
            <PageBoundary key={selectedKey}>
              <Suspense fallback={<p role="status">جار التحميل…</p>}>
                <ResortDates
                  cabinId={selectedKey}
                  cabinName={selectedName}
                  from={from}
                  to={to}
                  offerId={priceContext.offerId}
                  extensionHours={priceContext.extensionHours}
                  initialField={dateRoute.field}
                  destinationFor={dateDestination}
                  onConfirm={confirmCabinDates}
                />
              </Suspense>
            </PageBoundary>
          </Activity>
        )}
        <PageBoundary key={route.screen}>
          <Suspense fallback={<p role="status">جار التحميل…</p>}>
            {route.screen === "home" && (
              <HomeContent
                from={from}
                to={to}
                onDates={openDates}
                onSearch={startSearch}
                onLoyalty={() => navigate("account-info", "loyalty")}
                onBrowse={browseAll}
                onClear={clearSearchDates}
                onOffer={(id) => navigate("offers", id)}
                openDirectory={openDirectory}
              />
            )}
            {route.screen === "availability" && (
              <SearchResults
                {...cardProps}
                filters={filters}
                onFilters={setFilters}
                onDates={() => openDates()}
                venue={venue}
                onVenue={(id) => navigate("availability", id, { replace: true })}
              />
            )}
            {route.screen === "cabin" && (
              <StayDetailView
                unit={selected}
                gallery={gallery}
                onGallery={setGallery}
                favorite={favorites.includes(selectedKey)}
                onFavorite={() => toggleFavorite(selectedKey)}
                checkoutLabel={resortBasePrice?.checkoutLabel}
                onPolicy={() => setDialog("policy")}
                openSelection={openSelection}
                onNext={chooseStay}
              />
            )}
            {(route.screen === "addons" || route.screen === "review") && checkoutReady && (
              <BookingCheckout
                screen={route.screen}
                {...checkout}
                setExtras={setExtras}
                onGiftChange={setGiftIds}
                stayPolicy={stayPolicy}
                onChangeStay={editStay}
                onChangeExtras={() => navigate("addons", selectedKey)}
                review={review}
                openDates={openDates}
              />
            )}
            {route.screen === "favorites" && (
              <>
                <div className="page-intro">
                  <h1>أماكنك المفضلة</h1>
                  <p>كل الأماكن التي حفظتها للرجوع إليها</p>
                </div>
                {!member ? (
                  <div className="empty-state">
                    <Heart size={40} />
                    <h2>سجّل دخولك لحفظ أماكنك المفضلة</h2>
                    <button className="primary" onClick={() => navigate("account-info", "login")}>
                      تسجيل الدخول
                    </button>
                  </div>
                ) : favorites.length ? (
                  <div className="stay-grid">
                    {stays
                      .filter((unit) => favorites.includes(stayKey(unit)))
                      .map((unit) => (
                        <StayCard key={stayKey(unit)} unit={unit} {...cardProps} />
                      ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <Heart size={40} />
                    <h2>لا توجد أماكن في المفضلة</h2>
                    <p>احفظ مكانك المفضل بالضغط على أيقونة القلب</p>
                    <button className="primary" onClick={browseAll}>
                      استعرض الأماكن
                    </button>
                  </div>
                )}
              </>
            )}
            {route.screen === "locations" && (
              <VenueLocations>
                <HomeContact />
              </VenueLocations>
            )}
            {route.screen === "services" && (
              <Suspense fallback={<p role="status">جار عرض الخدمات…</p>}>
                <ServiceDirectory
                  venue={serviceVenue}
                  selected={serviceSection}
                  onVenueChange={(id) => navigate("services", id, { replace: true })}
                  onSelect={(title) =>
                    navigate(
                      "services",
                      title ? serviceVenue + "~" + encodeURIComponent(title) : serviceVenue,
                    )
                  }
                />
              </Suspense>
            )}

            {route.screen === "offers" && (
              <OffersShowcase
                selectedId={route.id}
                onDetails={(id) => navigate("offers", id)}
                onChooseLimited={chooseLimited}
                onChoose={(id) => navigate("availability", id)}
              />
            )}
            {route.screen === "bookings" && (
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
                      onClick={() => setBookingTab(item.id)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                {!member ? (
                  <div className="empty-state">
                    <CalendarDays size={42} />
                    <h2>سجّل دخولك لاستعراض حجوزاتك</h2>
                    <button className="primary" onClick={() => navigate("account-info", "login")}>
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
            )}
            {route.screen === "account" && (
              <AccountMenu
                onInfo={(id) => navigate("account-info", id)}
                onBookings={() => navigate("bookings")}
                onFavorites={() => navigate("favorites")}
                onHelp={() => navigate("account-info", "help")}
              />
            )}
            {route.screen === "account-info" && (
              <AccountInfo
                key={route.id}
                id={route.id}
                onExplore={() => navigate("home", "resort")}
                supportVenue={property}
                onInfo={(id) => navigate("account-info", id)}
                onLocations={() => openDirectory("locations")}
                onHelp={() => navigate("account-info", "help")}
                onFaq={() => navigate("account-info", "faq")}
              />
            )}
          </Suspense>
        </PageBoundary>
      </main>
      <SiteNav {...menu} className="bottom-nav" />
      {calendar && (
        <PageBoundary>
          <Suspense fallback={<p role="status">جار تحميل التقويم…</p>}>
            <SearchCalendar
              from={from}
              to={to}
              field={calendar.field}
              venue={route.screen === "availability" ? venue : undefined}
              onClose={() => setCalendar(null)}
              onConfirm={applyDates}
            />
          </Suspense>
        </PageBoundary>
      )}
      <Dialog
        open={!!dialog}
        onOpenChange={(open) => {
          if (!open) setDialog(null);
        }}
      >
        <DialogContent className="fd-dialog" showCloseButton={false} dir="rtl">
          <DialogClose asChild>
            <button className="dialog-close icon-button" aria-label="إغلاق">
              <X size={23} />
            </button>
          </DialogClose>
          <DialogTitle>{dialog === "policy" ? "معلومات الإقامة" : "الإشعارات"}</DialogTitle>
          <DialogDescription>
            {dialog === "policy" ? "معلومات الإقامة والسياسات" : "لا توجد إشعارات جديدة"}
          </DialogDescription>
          {dialog === "notifications" && (
            <div className="notification-empty">
              <Bell size={36} />
              <p>ستظهر هنا إشعارات الحجوزات والتحديثات عند توفرها.</p>
            </div>
          )}
          {dialog === "policy" && (
            <div className="policy-content">
              {stayPolicy.map((p) => (
                <div key={p.question}>
                  <strong>{p.question}</strong>
                  <p>{p.answer}</p>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
