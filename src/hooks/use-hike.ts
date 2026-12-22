import { useEffect, useState } from "react";
import type { Hike } from "@/types/hike";

type Settled = { key: string; hike: Hike | null };

/** Loads one hike's trail. The list only carries summaries. */
export function useHike(slug: string | null) {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<Settled | null>(null);
  const key = slug && `${slug}#${attempt}`;

  useEffect(() => {
    if (!slug || !key) return;
    const controller = new AbortController();
    fetch(`/api/hikes/${encodeURIComponent(slug)}`, {
      signal: controller.signal,
      // A copy saved before an update can lack fields this page needs.
      cache: "no-cache",
    })
      .then((response) =>
        response.ok ? (response.json() as Promise<Hike>) : null,
      )
      .then((hike) => (hike?.districts && hike.places ? hike : null))
      .catch(() => null)
      .then((hike) => {
        if (!controller.signal.aborted) setSettled({ key, hike });
      });
    return () => controller.abort();
  }, [slug, key]);

  const current = key && settled?.key === key ? settled : null;
  return {
    hike: current?.hike ?? null,
    failed: current !== null && current.hike === null,
    isLoading: key !== null && current === null,
    retry: () => setAttempt((value) => value + 1),
  };
}
