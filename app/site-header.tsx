import type { ReactNode } from "react";
import { ChevronRight, CircleHelp, UserRound, Home, Tag, ConciergeBell, MapPin } from "lucide-react";
import type { Route, Screen } from "./booking/booking-navigation";
import { isBookingStep, isBookingInProgress } from "./booking/booking-navigation";
import { HomeHeader } from "./home";
const NAV = [
  { id: "home", label: "الرئيسية", icon: Home },
  { id: "locations", label: "مواقعنا", icon: MapPin },
  { id: "offers", label: "العروض", icon: Tag },
  { id: "services", label: "الخدمات", icon: ConciergeBell },
  { id: "account", label: "حسابي", icon: UserRound },
] as const;

type Props = {
  route: Route;
  title: string;
  shareAction: ReactNode;
  property: string;
  nestedPage: boolean;
  serviceSection: string | null;
  navigate: (screen: Screen, id?: string) => void;
  back: () => void;
  onNotice: () => void;
};
export function SiteHeader({
  route,
  title,
  shareAction,
  property,
  nestedPage,
  serviceSection,
  navigate,
  back,
  onNotice,
}: Props) {
  const isSearchHome = route.screen === "home";
  const desktopNav = (
    <SiteNav route={route} property={property} navigate={navigate} className="desktop-nav" />
  );
  return (
    <header className={"app-header" + (isSearchHome ? " home-header" : "")}>
      {isSearchHome ? (
        <HomeHeader onHome={() => navigate("home", property)} onNotice={onNotice}>
          {desktopNav}
        </HomeHeader>
      ) : (
        <>
          {!nestedPage &&
          (["account", "locations"].includes(route.screen) ||
            (route.screen === "offers" && !route.id) ||
            (route.screen === "services" && !serviceSection)) ? (
            <span aria-hidden="true" className="header-back-placeholder" />
          ) : (
            <button className="back-button" onClick={back} aria-label="رجوع">
              <ChevronRight size={25} />
            </button>
          )}
          <h1>{title}</h1>
          {desktopNav}
          <div className="header-actions">
            {!(route.screen === "account-info" && route.id === "help") && (
              <button
                className="icon-button"
                aria-label="المساعدة والتواصل"
                onClick={() => navigate("account-info", "help")}
              >
                <CircleHelp size={23} />
              </button>
            )}
            {shareAction}
          </div>
        </>
      )}
    </header>
  );
}

export function SiteNav({
  route,
  property,
  navigate,
  className,
}: Pick<Props, "route" | "property" | "navigate"> & { className: string }) {
  const activeTab =
    route.screen === "availability" || isBookingStep(route.screen)
      ? "home"
      : ["favorites", "bookings", "account-info"].includes(route.screen)
        ? "account"
        : route.screen;
  return (
    !isBookingInProgress(route.screen) &&
    !(route.screen === "account-info" && route.id === "help") && (
      <nav className={className} aria-label="التنقل الرئيسي">
        {NAV.map((item) => (
          <button
            key={item.id}
            aria-current={activeTab === item.id ? "page" : undefined}
            className={activeTab === item.id ? "active" : ""}
            onClick={() =>
              navigate(item.id, item.id === "services" || item.id === "home" ? property : undefined)
            }
          >
            <item.icon
              size={24}
              fill={item.id === "home" && activeTab === "home" ? "currentColor" : "none"}
            />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    )
  );
}
