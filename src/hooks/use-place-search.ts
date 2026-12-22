import { useEffect, useState } from "react";
import type { Place } from "@/types/directions";

const DEBOUNCE_MS = 300;
type SearchResult = { places: Place[]; complete: boolean };

export function usePlaceSearch(text: string, enabled: boolean) {
  const query = text.trim();
  const active = enabled && query.length >= 2;
  const [settled, setSettled] = useState<
    ({ query: string } & SearchResult) | null
  >(null);

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      let result: SearchResult = { places: [], complete: false };
      try {
        const response = await fetch(
          `/api/places?q=${encodeURIComponent(query)}`,
          { signal: controller.signal },
        );
        if (response.ok) result = await response.json();
      } catch {
        // Handled below: an incomplete, empty result reads as a failed search.
      }
      if (!controller.signal.aborted) setSettled({ query, ...result });
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [active, query]);

  const current = active && settled?.query === query ? settled : null;
  return {
    active,
    places: current?.places ?? [],
    failed: current !== null && !current.complete,
    isLoading: active && current === null,
  };
}
