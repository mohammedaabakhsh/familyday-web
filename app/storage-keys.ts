// Project Pages share an origin. Scope device preferences to the app's path,
// independent of the current hash route and of a trailing index.html.
const path = typeof window === "undefined" ? "/" : window.location.pathname;
const scope = "familyday:" + path.replace(/\/(?:index\.html)?$/, "") + "/:";

export const storageKeys = {
  favorites: scope + "favorites",
  draft: scope + "booking-draft-v1",
  privacy: scope + "privacy-preferences",
  notifications: scope + "notification-preferences",
};
