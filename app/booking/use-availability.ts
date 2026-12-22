import { useState, useEffect } from "react";
import { stayTimes } from "./booking-dates";
import { loadAvailability, type AvailabilityResult } from "./availability";
const emptyAvailability: AvailabilityResult = { connection: "not_configured", stays: [] };

export function useAvailability(
  from: string,
  to: string,
  cabinId?: string,
  departureTime = stayTimes.departure,
  refreshKey?: object,
) {
  const [inventory, setInventory] = useState<{ key: string; result: AvailabilityResult } | null>(null);

  const key = [from, to, cabinId ?? "", departureTime].join("/");
  useEffect(() => {
    if (!from || !to || from >= to) return;
    const controller = new AbortController();
    const update = (result: AvailabilityResult) => {
      if (!controller.signal.aborted) setInventory({ key, result });
    };
    loadAvailability(
      { arrival: from, departure: to, cabinId, arrivalTime: stayTimes.arrival, departureTime },
      controller.signal,
    )
      .then(update)
      .catch(() => update({ connection: "error", stays: [] }));
    return () => controller.abort();
  }, [from, to, cabinId, departureTime, key, refreshKey]);
  return inventory?.key === key ? inventory.result : emptyAvailability;
}
