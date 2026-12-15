"use client";
import { Component, lazy, type ReactNode, Suspense, useState } from "react";
import { Bell, X, CalendarDays, Heart } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogClose } from "@/components/ui/dialog";

import { AccountMenu, AccountInfo, LoginMethods, type AccountSession } from "./account-pages";
import { HomeContent, HomeContact } from "./home";
import { SiteHeader, SiteNav } from "./site-header";
import { useBooking } from "./use-booking";
import { isBookingStep } from "./booking-navigation";
import { StayCard, SearchResults } from "./search-results";
import { stays, stayKey } from "./stays";
import { getProperty } from "./property-catalog";
import ResortBookingSteps from "./resort-booking-steps";
import VenueLocations from "./venue-locations";
import "./visitor-guide.css";

const ServiceDirectory = lazy(() => import("./service-directory"));
const StayDetailView = lazy(() =>
  import("./stay-detail-view").then((module) => ({ default: module.StayDetailView })),
);
const SearchCalendar = lazy(() =>
  import("./search-calendar").then((module) => ({ default: module.SearchCalendar })),
);
const BookingCheckout = lazy(() =>
  import("./booking-checkout").then((module) => ({ default: module.BookingCheckout })),
);
const ResortDates = lazy(() => import("./resort-dates"));
const OffersShowcase = lazy(() => import("./offers-showcase"));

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
  const {
    route,
    property,
    selectedKey,
    selected,
    selectedPlace,
    selectedName,
    from,
    to,
    filters,
    setFilters,
    calendar,
    setCalendar,
    dialog,
    setDialog,
    loginOpen,
    setLoginOpen,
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
    favorites,
    toggleFavorite,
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
    review,
    editStay,
    confirmCabinDates,
    selectResortStep,
    navigate,
    back,
  } = useBooking();
  const [accountSession, setAccountSession] = useState<AccountSession>({
    name: "",
    phone: "",
    email: "",
    gender: "",
    signedIn: false,
  });
  const [bookingTab, setBookingTab] = useState<"upcoming" | "past" | "cancelled">("upcoming");

  const resultPlace = route.id ? getProperty(route.id) : undefined;
  const venue = resultPlace && !resultPlace.disabled ? resultPlace.id : "all";
  const cardProps = { from, to, availability, favorites, toggleFavorite, openSelection };
  const menu = { route, property, navigate };
  return (
    <div className={"app-shell" + (bookingInProgress ? " booking-in-progress" : "")} dir="rtl">
      <SiteHeader
        key={route.screen === "cabin" ? selectedKey : route.screen}
        {...menu}
        title={title}
        nestedPage={nestedPage}
        serviceSection={serviceSection}
        back={back}
        onNotice={() => setDialog("notifications")}
      />
      <main id="content" tabIndex={-1} className={"main-content view-" + route.screen} aria-label={title}>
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
        <PageBoundary key={route.screen}>
          <Suspense fallback={<p role="status">جار التحميل…</p>}>
            {route.screen === "home" && (
              <HomeContent
                from={from}
                to={to}
                onDates={openDates}
                onSearch={startSearch}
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
            {route.screen === "dates" && (
              <>
                <ResortDates
                  key={selectedKey}
                  cabinId={selectedKey}
                  cabinName={selectedName}
                  from={from}
                  to={to}
                  offerId={selectedPlace.id === "resort" ? priceContext.offerId : priceContext.otherOfferId}
                  extensionHours={priceContext.extensionHours}
                  initialField={route.field}
                  confirmLabel={
                    route.resume === "review"
                      ? "حفظ الموعد والعودة للمراجعة"
                      : route.resume === "cabin"
                        ? "حفظ الموعد"
                        : "التالي"
                  }
                  onConfirm={confirmCabinDates}
                />
              </>
            )}

            {(route.screen === "addons" || route.screen === "review") && ready && canSkipDate && (
              <BookingCheckout
                screen={route.screen}
                selectedKey={selectedKey}
                extras={extras}
                setExtras={setExtras}
                from={from}
                to={to}
                priceContext={priceContext}
                stayPolicy={stayPolicy}
                signedIn={accountSession.signedIn}
                onLogin={() => setLoginOpen(true)}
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
                {favorites.length ? (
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
                onResortChoose={() => navigate("availability", "resort")}
                onOtherChoose={(id) => navigate("availability", id)}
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
                {!accountSession.signedIn && (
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
                session={accountSession}
                onLogout={() =>
                  setAccountSession({ name: "", phone: "", email: "", gender: "", signedIn: false })
                }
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
                initialVenue={property}
                session={accountSession}
                onSession={setAccountSession}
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
      <Dialog open={loginOpen} onOpenChange={setLoginOpen}>
        <DialogContent className="fd-dialog booking-login-dialog" showCloseButton={false} dir="rtl">
          <DialogClose asChild>
            <button className="dialog-close icon-button" aria-label="إغلاق">
              <X size={23} />
            </button>
          </DialogClose>
          <DialogTitle>تسجيل الدخول</DialogTitle>
          <DialogDescription>اختر طريقة تسجيل الدخول لإكمال حجزك</DialogDescription>
          <LoginMethods phone={accountSession.phone} />
        </DialogContent>
      </Dialog>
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
