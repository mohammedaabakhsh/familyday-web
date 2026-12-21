import { routeHash } from "./booking/booking-navigation";

export type ShareData = { title: string; url: string; text?: string };

// Keep the deployment directory, never query parameters, draft state or a checkout link.
export function publicLink(screen: "cabin" | "offers", id: string) {
  const url = new URL(window.location.pathname, window.location.origin);
  url.hash = routeHash(screen, id);
  return url.href;
}

export async function shareOrCopy(data: ShareData, clipboardText: string) {
  if (typeof navigator.share === "function") {
    try {
      await navigator.share(data);
      return "shared";
    } catch (error) {
      // Dismissing a share sheet must never write to the guest's clipboard.
      if (error instanceof Error && error.name === "AbortError") return "cancelled";
      return "manual";
    }
  }
  try {
    await navigator.clipboard.writeText(clipboardText);
    return "copied";
  } catch {
    return "manual";
  }
}
