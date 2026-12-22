"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import type { Coordinates } from "@/types/destination";
import { FieldError, FormField } from "./form-parts";

const LocationMap = dynamic(() => import("./location-map"), { ssr: false });

/** Five decimals is about a metre. */
const format = (degrees: number) => String(Number(degrees.toFixed(5)));

type Props = { initial?: Coordinates; error?: string };

export function LocationField({ initial, error }: Props) {
  const [latitude, setLatitude] = useState(String(initial?.latitude ?? ""));
  const [longitude, setLongitude] = useState(String(initial?.longitude ?? ""));
  const [point, setPoint] = useState<Coordinates | null>(initial ?? null);

  const pick = useCallback((next: Coordinates) => {
    setLatitude(format(next.latitude));
    setLongitude(format(next.longitude));
    setPoint(next);
  }, []);

  function showTyped() {
    const next = { latitude: Number(latitude), longitude: Number(longitude) };
    if (latitude && longitude && Object.values(next).every(Number.isFinite))
      setPoint(next);
  }

  const shared = {
    required: true,
    type: "number",
    step: "any",
    onBlur: showTyped,
  } as const;
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Click the map or drag the pin. You can also type the coordinates.
      </p>
      <div className="h-80 overflow-hidden rounded-lg border bg-muted">
        <LocationMap value={point} onChange={pick} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          {...shared}
          label="Latitude"
          name="latitude"
          value={latitude}
          onChange={(event) => setLatitude(event.target.value)}
          aria-invalid={error ? true : undefined}
        />
        <FormField
          {...shared}
          label="Longitude"
          name="longitude"
          value={longitude}
          onChange={(event) => setLongitude(event.target.value)}
        />
      </div>
      {error && <FieldError>{error}</FieldError>}
    </div>
  );
}
