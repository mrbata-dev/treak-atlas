"use client";

import { useEffect } from "react";
import {
  Map,
  MapControls,
  MapMarker,
  MarkerContent,
  useMap,
} from "@/components/ui/map";
import {
  isInBounds,
  mapStyles,
  nepalBounds,
  nepalPannable,
} from "@/lib/maps/basemap";
import type { Coordinates } from "@/types/destination";

type Props = {
  value: Coordinates | null;
  onChange: (value: Coordinates) => void;
};

export default function LocationMap({ value, onChange }: Props) {
  return (
    <Map
      styles={mapStyles}
      bounds={nepalBounds}
      fitBoundsOptions={{ padding: 16 }}
      maxBounds={nepalPannable}
      attributionControl={{ compact: true }}
    >
      <MapControls position="top-right" />
      <PickPoint value={value} onPick={onChange} />
      {value && isInBounds(value) && (
        <MapMarker
          {...value}
          draggable
          onDragEnd={({ lat, lng }) =>
            onChange({ latitude: lat, longitude: lng })
          }
        >
          <MarkerContent>
            <span className="block size-6 rounded-full border-4 border-white bg-highlight shadow-md" />
          </MarkerContent>
        </MapMarker>
      )}
    </Map>
  );
}

function PickPoint(props: {
  value: Coordinates | null;
  onPick: (value: Coordinates) => void;
}) {
  const { value, onPick } = props;
  const { map, isLoaded } = useMap();

  useEffect(() => {
    if (!map || !isLoaded) return;
    const pick = ({ lngLat }: { lngLat: { lng: number; lat: number } }) =>
      onPick({ latitude: lngLat.lat, longitude: lngLat.lng });
    map.on("click", pick);
    return () => {
      map.off("click", pick);
    };
  }, [map, isLoaded, onPick]);

  // Follows typed coordinates, but stays still while the pin is in view.
  useEffect(() => {
    if (!map || !isLoaded || !value || !isInBounds(value)) return;
    const point: [number, number] = [value.longitude, value.latitude];
    if (map.getZoom() < 9 || !map.getBounds().contains(point))
      map.easeTo({ center: point, zoom: Math.max(map.getZoom(), 10) });
  }, [map, isLoaded, value]);

  return null;
}
