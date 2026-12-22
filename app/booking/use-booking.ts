import { useCallback, useRef, useState, useEffect, useLayoutEffect } from "react";
import { storageKeys } from "../storage-keys";
import { readBookingDraft } from "./booking-draft";
import { capturePosition, restorePosition } from "../browsing-position";
import {
  isBookingStep,
  isBookingInProgress,
  readRoute,
  routeHash,
  type Screen,
  type Route,
  type DateReturn,
  type DateField,
  type ResortStep,
} from "./booking-navigation";
import { addDays } from "date-fns";
import { dateKey as iso, jeddahDateKey, parseDate } from "./booking-dates";
import { type AddonSelection, EMPTY_ADDONS } from "../services/addon-selection";
import { getProperty } from "../stays/property-catalog";
import { getResortPrice, plansForUnit, bookingPlanIssue } from "./resort-pricing";
import { offerDepartureTime } from "../offers/resort-offers";
import { changeOfferExtras } from "../offers/offer-gifts";
import { isLimitedPlanId } from "../offers/limited-offers";
import { useOfferAvailability } from "../offers/offer-availability";
import { getStayAvailability } from "./availability";
import { selectedStay, validSelection, selectionName } from "../stays/stays";
import { initialFilters } from "../stays/search-results";
import { accountInfoTitles } from "../account/account-navigation";
import { useAvailability } from "./use-availability";
import cabinData from "../stays/cabins.json";
import { policyFor } from "../stays/stay-policies";

export function useBooking() {
  const [route, setRoute] = useState<Route>({ screen: "home", id: "resort" });
  const [dateRoute, setDateRoute] = useState<Route | null>(null);
  const [property, setProperty] = useState("resort");
  const [nestedPage, setNestedPage] = useState(false);
  const editingCabin = useRef(false);
  // A shared stay can open in a browser that already has a different booking in progress.
  const preserveOtherDraft = useRef(false);
  const [selectedKey, setSelectedKey] = useState("1");
  const selectedKeyRef = useRef("1");

  const [filters, setFilters] = useState(initialFilters);
  const [calendar, setCalendar] = useState<{ field?: DateField } | null>(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [planId, setPlanId] = useState<string | null>(null);
  const [offerCabinId, setOfferCabinId] = useState<string | null>(null);
  const [giftIds, setGiftIds] = useState<string[]>([]);
  const [confirmedPlanId, setConfirmedPlanId] = useState<string | null>(null);
  const [resortExtensionHours, setResortExtensionHours] = useState(0);

  const [ready, setReady] = useState(false);
  const [extras, setExtras] = useState<AddonSelection>(EMPTY_ADDONS);
  const { ids: addons, quantities: addonQuantities } = extras;
  const [gallery, setGallery] = useState(0);
  const [dialog, setDialog] = useState<"policy" | "notifications" | null>(null);

  const selected = selectedStay(selectedKey);
  const selectedPlace = getProperty(selected.property)!;
  const selectedName = selectionName(selectedKey);
  const hasDates = !!from && !!to && to > from;
  const { isSoldOut, read, inventory } = useOfferAvailability();
  const priceContext = {
    cabinId: selectedKey,
    offerId: offerCabinId === selectedKey ? planId : null,
    extensionHours: resortExtensionHours,
    giftIds,
  };
  const resortBasePrice = getResortPrice(from, to, [], {}, priceContext);
  const selectedOffer = resortBasePrice?.offer;
  const campaign = selectedOffer?.limited;
  const limitedSelection = isLimitedPlanId(planId);
  const availabilityCabinId =
    isBookingStep(route.screen) && selectedOffer && !campaign?.companionId ? selectedKey : undefined;

  const departureTime = offerDepartureTime(
    !!selectedOffer?.shortStay && isBookingStep(route.screen),
    resortBasePrice?.extensionHours,
  );
  const availability = useAvailability(from, to, availabilityCabinId, departureTime, inventory);
  const companion = campaign?.companionId;
  function unavailable(id: string) {
    if (getStayAvailability(id, availability) === "unavailable") return true;
    if (!campaign) return false;
    for (let day = parseDate(from); iso(day) < to; day = addDays(day, 1)) {
      if (read(id, iso(day)) === "unavailable") return true;
    }
    return false;
  }
  const canSkipDate =
    hasDates &&
    from >= jeddahDateKey() &&
    (!resortBasePrice?.autoServices.length || confirmedPlanId === planId) &&
    (!campaign || !isSoldOut(campaign, selectedKey)) &&
    (!companion || !unavailable(companion)) &&
    !resortBasePrice?.offerIssue &&
    !unavailable(selectedKey);
  const stayPolicy = policyFor(selectedPlace.id);

  const [serviceVenue, encodedServiceSection] = (
    route.screen === "services" ? (route.id ?? property) : property
  ).split("~", 2);
  let serviceSection: string | null = null;
  if (encodedServiceSection) {
    try {
      serviceSection = decodeURIComponent(encodedServiceSection);
    } catch {
      /* Ignore malformed links. */
    }
  }
  const title = {
    availability: hasDates ? "نتائج البحث" : "أماكن الإقامة",
    home: "يوم العائلة",
    cabin: selectedName,
    dates: "الموعد والعروض",
    addons: "إضافات الإقامة",
    review: "مراجعة الحجز",
    favorites: "المفضلة",
    offers: "العروض",
    bookings: "حجوزاتي",
    account: "حسابي",
    "account-info": accountInfoTitles[route.id ?? ""] ?? "معلومات الحساب",
    services: "الخدمات",
    locations: "مواقع فروعنا",
  }[route.screen];
  const clearBookingOffer = useCallback(() => {
    setOfferCabinId(null);
    setPlanId(null);
    setGiftIds([]);
    setConfirmedPlanId(null);
    setResortExtensionHours(0);
  }, []);
  const syncedHash = useRef("");
  const syncLocation = useCallback(() => {
    syncedHash.current = window.location.hash;
    const nextRoute = readRoute(window.location.hash, window.history.state?.familyDayField);
    const { screen, id } = nextRoute;
    if (screen !== "availability") editingCabin.current = false;
    const state = window.history.state;
    setNestedPage(!!state?.familyDayNested);

    // A visit to help or its links pauses the current date editor. All other exits discard it.
    const inHelp = (screen === "account-info" && (id === "help" || id === "faq")) || screen === "locations";
    if (!inHelp) setDateRoute(screen === "dates" && id && validSelection(id) ? nextRoute : null);

    setDialog(null);
    setCalendar(null);
    const placeId = id?.split("~")[0];
    const place = placeId ? getProperty(placeId) : undefined;
    if (screen === "availability" || screen === "services" || screen === "home") {
      if (place && !place.disabled) setProperty(place.id);
      else if (screen === "home") setProperty("resort");
      if (screen === "availability") setFilters(state?.familyDayFilters ?? initialFilters);
    }
    if (screen === "account-info" && (id === "policies" || id === "bio")) {
      const target = id === "policies" ? "faq" : "about";
      window.history.replaceState(state, "", routeHash("account-info", target));
      setRoute({ screen: "account-info", id: target });
      return;
    }
    if (screen === "account-info" && (!id || !Object.hasOwn(accountInfoTitles, id))) {
      window.history.replaceState(state, "", routeHash("account"));
      setRoute({ screen: "account" });
      return;
    }
    if (screen === "services" && (!place || place.disabled)) {
      window.history.replaceState(state, "", routeHash("services", "resort"));
      setProperty("resort");
      setRoute({ screen: "services", id: "resort" });
      return;
    }
    if (isBookingStep(screen)) {
      if (id === "both") {
        window.history.replaceState(null, "", routeHash("availability", "stay"));
        setProperty("stay");
        setRoute({ screen: "availability", id: "stay" });
        window.scrollTo(0, 0);
        return;
      }
      if (!id || !validSelection(id)) {
        window.history.replaceState(null, "", routeHash("home", "resort"));
        setProperty("resort");
        setRoute({ screen: "home", id: "resort" });
        return;
      }
      if (selectedKeyRef.current !== id) {
        setExtras(EMPTY_ADDONS);
        clearBookingOffer();
      }
      selectedKeyRef.current = id;
      setSelectedKey(id);
      setProperty(selectedStay(id).property);
      setGallery(screen === "cabin" ? (state?.familyDayGallery ?? 0) : 0);
    }
    setRoute(nextRoute);
  }, [clearBookingOffer]);
  const navigate = useCallback(
    (
      screen: Screen,
      id?: string,
      options: {
        resume?: DateReturn;
        field?: DateField;
        replace?: boolean;
        nested?: boolean;
        unit?: string;
      } = {},
    ) => {
      const hash = routeHash(screen, id, options.resume);
      const { history, location } = window;
      if (hash === location.hash) return;
      if (options.replace) {
        // Switching filters is still the same visit to the results list.
        history.replaceState(
          {
            ...history.state,
            familyDayField: options.field,
            familyDayFilters:
              screen === "availability" ? { ...initialFilters, sort: filters.sort } : undefined,
            familyDayPosition: undefined,
            familyDayGallery: undefined,
          },
          "",
          hash,
        );
      } else {
        history.replaceState(
          {
            ...history.state,
            familyDayPosition: capturePosition(options.unit),
            familyDayFilters: filters,
            familyDayGallery: gallery,
          },
          "",
        );
        history.pushState(
          {
            familyDayPrevious: location.hash,
            familyDayField: options.field,
            familyDayNested: options.nested,
          },
          "",
          hash,
        );
      }
      syncLocation();
    },
    [syncLocation, filters, gallery],
  );

  // Use an existing booking entry when going back, including the browser's Back gesture.
  function returnTo(screen: Screen, id?: string) {
    if (window.history.state?.familyDayPrevious === routeHash(screen, id)) window.history.back();
    else navigate(screen, id, { replace: true });
  }

  // Restore device-only data after hydration, before enabling storage writes.
  useEffect(() => {
    let mounted = true;
    queueMicrotask(() => {
      if (!mounted) return;
      try {
        const draft = readBookingDraft(localStorage.getItem(storageKeys.draft), jeddahDateKey());
        if (draft) {
          const { screen, id } = readRoute(location.hash);
          if (isBookingStep(screen) && id && id !== draft.selectedKey) {
            preserveOtherDraft.current = true;
          } else {
            setFrom(draft.from);
            setTo(draft.to);
            selectedKeyRef.current = draft.selectedKey;
            setSelectedKey(draft.selectedKey);
            setExtras({ ids: draft.addons, quantities: draft.addonQuantities });
            setOfferCabinId(draft.offerCabinId);
            setPlanId(draft.resortOfferId ?? draft.otherOfferId);
            setGiftIds(draft.giftIds);
            setConfirmedPlanId(draft.confirmedPlanId);
            setResortExtensionHours(draft.resortExtensionHours);
          }
        } else localStorage.removeItem(storageKeys.draft);
      } catch {
        /* Storage is optional. */
      }
      syncLocation();
      setReady(true);
    });
    const previousScrollRestoration = window.history.scrollRestoration;
    window.history.scrollRestoration = "manual";
    // History traversal can fire both events. Restore scroll and form state only once.
    const onHashChange = () => {
      if (syncedHash.current !== window.location.hash) syncLocation();
    };
    window.addEventListener("popstate", syncLocation);
    window.addEventListener("hashchange", onHashChange);
    return () => {
      mounted = false;
      window.history.scrollRestoration = previousScrollRestoration;
      window.removeEventListener("popstate", syncLocation);
      window.removeEventListener("hashchange", onHashChange);
    };
  }, [syncLocation]);

  useLayoutEffect(() => {
    if (!ready) return;
    document.title = route.screen === "home" ? "يوم العائلة | إقامتك الخاصة" : title + " | يوم العائلة";
  }, [title, route.screen, ready]);
  useLayoutEffect(() => {
    if (!ready) return;
    const previous = document.activeElement;
    if (!previous || previous === document.body || previous.closest(".bottom-nav, .desktop-nav")) {
      document.getElementById("content")?.focus({ preventScroll: true });
    }
    return restorePosition(window.history.state?.familyDayPosition);
  }, [route, ready]);
  useEffect(() => {
    if (!ready || (route.screen !== "addons" && route.screen !== "review")) return;
    // Deep links and history navigation must enforce the same gates as the buttons.
    if (canSkipDate && (route.screen !== "review" || resortBasePrice?.giftsComplete)) return;
    const frame = requestAnimationFrame(() =>
      navigate(canSkipDate ? "addons" : "dates", selectedKey, { replace: true }),
    );
    return () => cancelAnimationFrame(frame);
  }, [ready, route.screen, canSkipDate, resortBasePrice?.giftsComplete, selectedKey, navigate]);
  useEffect(() => {
    if (!ready) return;
    try {
      if (!from && !to && !addons.length && !planId) {
        if (!preserveOtherDraft.current) localStorage.removeItem(storageKeys.draft);
        return;
      }
      // Saving a new selection replaces the previous draft. Browsing alone never does.
      preserveOtherDraft.current = false;
      localStorage.setItem(
        storageKeys.draft,
        JSON.stringify({
          version: 1,
          savedAt: Date.now(),
          selectedKey,
          from,
          to,
          addons,
          addonQuantities,
          offerCabinId,
          planId,
          confirmedPlanId,
          giftIds,
          resortExtensionHours,
        }),
      );
    } catch {
      /* Storage is optional. */
    }
  }, [
    ready,
    selectedKey,
    from,
    to,
    addons,
    addonQuantities,
    offerCabinId,
    planId,
    confirmedPlanId,
    giftIds,
    resortExtensionHours,
  ]);
  useEffect(() => {
    const ctx = (
      document as Document & {
        modelContext?: { registerTool: (tool: unknown, options?: unknown) => unknown };
      }
    ).modelContext;
    if (!ctx?.registerTool) return;
    const life = new AbortController();
    try {
      Promise.resolve(
        ctx.registerTool(
          {
            name: "start_cabin_preview",
            title: "عرض تفاصيل كوخ",
            description: "Open accommodation specifications without creating a booking.",
            inputSchema: {
              type: "object",
              properties: { cabin_id: { type: "integer", enum: cabinData.map((c) => c.id) } },
              required: ["cabin_id"],
              additionalProperties: false,
            },
            annotations: { readOnlyHint: false },
            execute: async (input: unknown) => {
              const key = String((input as { cabin_id: number }).cabin_id);
              if (!validSelection(key)) throw new Error("Unknown accommodation");
              navigate("cabin", key);
              return { screen: "cabin", name: selectionName(key), booking_created: false };
            },
          },
          { signal: life.signal },
        ),
      ).catch(() => {});
    } catch {
      /* Optional browser capability. */
    }
    return () => life.abort();
  }, [navigate]);

  function retainExtrasForOffer(nextId: string | null, targetKey = selectedKey) {
    const plans = plansForUnit(selectedKey);
    const previous = plans.find((plan) => plan.id === planId)?.limited;
    const next = plans.find((plan) => plan.id === nextId)?.limited;
    // A withdrawn campaign can no longer tell us which items were discounted.
    if (limitedSelection && !previous) setExtras(EMPTY_ADDONS);
    else setExtras((current) => changeOfferExtras(current, targetKey, previous, giftIds, next));
  }

  function openSelection(key: string) {
    const keepExtras =
      key === selectedKey || (editingCabin.current && selectedStay(key).property === selectedPlace.id);
    editingCabin.current = false;
    // Reopening the same result is not a new rate selection.
    const keepRate = key === selectedKey && offerCabinId === key && canSkipDate;
    if (!keepRate) {
      // Drop the old cabin's benefits without losing independently ordered extras.
      if (!keepExtras) setExtras(EMPTY_ADDONS);
      else if (limitedSelection) retainExtrasForOffer(null, key);
      clearBookingOffer();
    }
    selectedKeyRef.current = key;
    setSelectedKey(key);
    setGallery(0);
    navigate("cabin", key, { unit: key });
  }

  function openDates(field?: DateField) {
    if (isBookingStep(route.screen)) {
      navigate("dates", selectedKey, { resume: route.screen === "review" ? "review" : undefined, field });
    } else setCalendar({ field });
  }
  function clearSearchDates() {
    setFrom("");
    setTo("");
    clearBookingOffer();
    setExtras(EMPTY_ADDONS);
    editingCabin.current = false;
  }
  function browseAll() {
    clearSearchDates();
    navigate("availability", "all");
  }
  function startSearch() {
    if (hasDates) navigate("availability", "all");
    else openDates();
  }
  function applyDates(arrival: string, departure: string) {
    if (
      offerCabinId === selectedKey &&
      getResortPrice(arrival, departure, [], {}, priceContext)?.offerIssue
    ) {
      leaveOffer();
    }
    setFrom(arrival);
    setTo(departure);
    setCalendar(null);
    if (route.screen === "home") navigate("availability", "all");
  }
  function cancelBooking() {
    clearSearchDates();
    setGallery(0);
    navigate("home", selectedPlace.id, { replace: true });
  }
  function leaveOffer() {
    if (limitedSelection) retainExtrasForOffer(null);
    clearBookingOffer();
  }

  function chooseRegular(venue: string) {
    // Selecting a regular promotion starts a manual rate choice, even for the same unit.
    leaveOffer();
    navigate("availability", venue);
  }

  function chooseLimited(id: string, unitId: string) {
    const plan = plansForUnit(unitId).find((item) => item.id === id);
    if (!plan?.limited || isSoldOut(plan.limited, unitId)) return;
    if (!hasDates || bookingPlanIssue(plan, from, to)) {
      setFrom("");
      setTo("");
    }
    if (selectedKey !== unitId || planId !== id) {
      if (selectedKey === unitId) retainExtrasForOffer(id);
      else setExtras(EMPTY_ADDONS);
      setGiftIds([]);
      setConfirmedPlanId(null);
    }
    selectedKeyRef.current = unitId;
    setSelectedKey(unitId);
    setOfferCabinId(unitId);
    setPlanId(id);
    setResortExtensionHours(0);
    navigate("dates", unitId);
  }
  function chooseStay() {
    navigate("dates", selectedKey);
  }
  function review() {
    if (canSkipDate) continueBooking("review");
    else navigate("dates", selectedKey, { resume: "review" });
  }
  function changesCampaign(offer: string | null) {
    return planId !== offer && (limitedSelection || isLimitedPlanId(offer));
  }
  function dateDestination(offer: string | null): DateReturn | "addons" {
    return changesCampaign(offer) ? "addons" : (dateRoute?.resume ?? "addons");
  }
  function confirmCabinDates(arrival: string, departure: string, offer: string | null, extension: number) {
    setFrom(arrival);
    setTo(departure);
    setOfferCabinId(selectedKey);
    const destination = dateDestination(offer);
    if (changesCampaign(offer)) {
      retainExtrasForOffer(offer);
      setGiftIds([]);
    }
    setPlanId(offer);
    setConfirmedPlanId(offer);
    setResortExtensionHours(extension);
    if (destination !== "addons") returnTo(destination, selectedKey);
    else continueBooking("addons");
  }
  function continueBooking(step: "addons" | "review") {
    if (window.history.state?.familyDayPrevious === routeHash(step, selectedKey)) window.history.back();
    else navigate(step, selectedKey);
  }
  function selectResortStep(step: ResortStep) {
    if (step === "dates")
      navigate("dates", selectedKey, { resume: route.screen === "review" ? "review" : undefined });
    else if (route.screen === "cabin" && step === "addons") chooseStay();
    else navigate(step, selectedKey);
  }
  function openDirectory(screen: "services" | "locations" | "offers", id?: string) {
    navigate(screen, id, { nested: true });
  }
  function back() {
    // Only go back through an entry we pushed. An empty hash is the real home page.
    if (typeof window.history.state?.familyDayPrevious === "string") {
      window.history.back();
      return;
    }
    // A shared link opened directly has no in-app predecessor.
    if (route.screen === "account-info" && ["privacy", "cookieSettings", "terms"].includes(route.id ?? ""))
      returnTo("account-info", "about");
    else if (route.screen === "offers" && route.id) returnTo("offers");
    else if (route.screen === "services" && serviceSection) returnTo("services", serviceVenue);
    else if (route.screen === "dates")
      returnTo(route.resume === "review" && canSkipDate ? "review" : "cabin", selectedKey);
    else if (route.screen === "addons") returnTo("dates", selectedKey);
    else if (route.screen === "review") returnTo("addons", selectedKey);
    else if (route.screen === "favorites" || route.screen === "bookings" || route.screen === "account-info")
      returnTo("account");
    else returnTo("home", property);
  }

  function editStay() {
    editingCabin.current = true;
    navigate("availability", "resort");
  }
  return {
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
    bookingInProgress: isBookingInProgress(route.screen),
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
    chooseRegular,
    chooseLimited,
    setGiftIds,
    review,
    editStay,
    confirmCabinDates,
    dateDestination,
    selectResortStep,
    navigate,
    back,
  };
}
