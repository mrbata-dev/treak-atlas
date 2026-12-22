"use client";

import { useEffect } from "react";
import { useMap } from "@/components/ui/map";

const ID = "route-arrows";
const SIZE = 40;

/** A white disc with a chevron, legible over the line at any zoom. */
function drawArrow() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.lineWidth = 4;
  context.strokeStyle = "#174c3c";
  context.fillStyle = "#ffffff";
  context.beginPath();
  context.arc(SIZE / 2, SIZE / 2, SIZE / 2 - 3, 0, Math.PI * 2);
  context.fill();
  context.stroke();
  context.lineWidth = 5;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.beginPath();
  context.moveTo(17, 12);
  context.lineTo(25, 20);
  context.lineTo(17, 28);
  context.stroke();
  return context.getImageData(0, 0, SIZE, SIZE);
}

/** Chevrons along the line that point the way of travel. */
export function RouteArrows({
  coordinates,
}: {
  coordinates: [number, number][];
}) {
  const { map, isLoaded } = useMap();

  useEffect(() => {
    if (!map || !isLoaded) return;
    const image = drawArrow();
    if (!image) return;
    if (!map.hasImage(ID)) map.addImage(ID, image, { pixelRatio: 2 });
    map.addSource(ID, {
      type: "geojson",
      data: {
        type: "Feature",
        properties: {},
        geometry: { type: "LineString", coordinates },
      },
    });
    map.addLayer({
      id: ID,
      type: "symbol",
      source: ID,
      layout: {
        "symbol-placement": "line",
        "symbol-spacing": 90,
        "icon-image": ID,
        "icon-allow-overlap": true,
        "icon-ignore-placement": true,
      },
    });
    // MapRoute lifts the selected line above new layers, so follow it up.
    const raise = () => {
      if (map.getLayer(ID) && map.getLayersOrder().at(-1) !== ID) {
        map.moveLayer(ID);
      }
    };
    map.on("styledata", raise);
    return () => {
      map.off("styledata", raise);
      // The style may already be gone when the theme changes or on unmount.
      if (!map.style) return;
      if (map.getLayer(ID)) map.removeLayer(ID);
      if (map.getSource(ID)) map.removeSource(ID);
    };
  }, [map, isLoaded, coordinates]);

  return null;
}
