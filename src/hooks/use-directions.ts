import { useEffect, useState } from "react";
import type { DirectionsResult, Place, TravelMode } from "@/types/directions";

const toParam = ({ latitude, longitude }: Place) =>
  `${latitude.toFixed(6)},${longitude.toFixed(6)}`;

/** Fetches a route whenever both ends are set. Stale responses are ignored. */
export function useDirections(
  from: Place | null,
  to: Place | null,
  mode: TravelMode,
) {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<{
    key: string;
    result: DirectionsResult;
  } | null>(null);

  const query =
    from && to
      ? new URLSearchParams({
          from: toParam(from),
          to: toParam(to),
          mode,
        }).toString()
      : null;
  const key = query && `${query}#${attempt}`;

  useEffect(() => {
    if (!query || !key) return;
    const controller = new AbortController();
    fetch(`/api/directions?${query}`, { signal: controller.signal })
      .then((response) => response.json() as Promise<DirectionsResult>)
      .catch((): DirectionsResult => ({ ok: false, code: "unavailable" }))
      .then((result) => {
        if (!controller.signal.aborted) setSettled({ key, result });
      });
    return () => controller.abort();
  }, [query, key]);

  const result = key && settled?.key === key ? settled.result : null;
  return {
    key,
    result,
    isLoading: key !== null && result === null,
    retry: () => setAttempt((current) => current + 1),
  };
}
