import { createRoot } from "react-dom/client";
import { storageKeys } from "../app/storage-keys";
import Experience from "../app/experience";
import "../app/globals.css";
import "../app/app-design.css";

// Copy existing Web preferences once, without overwriting newer choices or
// removing the original values shared by older Pages deployments.
function migrateWebPreferences() {
  if (!/^\/familyday-web\/(?:index\.html)?$/.test(location.pathname)) return;
  const marker = storageKeys.favorites + ":migrated";
  try {
    if (localStorage.getItem(marker)) return;
    const previous = [
      ["familyday-favorites", storageKeys.favorites],
      ["familyday-booking-draft-v1", storageKeys.draft],
      ["fd-privacy-preferences", storageKeys.privacy],
      ["fd-notification-preferences", storageKeys.notifications],
    ];
    for (const [oldKey, key] of previous) {
      const value = localStorage.getItem(oldKey);
      if (value !== null && localStorage.getItem(key) === null) localStorage.setItem(key, value);
    }
    localStorage.setItem(marker, "1");
  } catch {
    // The site also works with device storage disabled.
  }
}

migrateWebPreferences();
createRoot(document.getElementById("root")!).render(<Experience />);
