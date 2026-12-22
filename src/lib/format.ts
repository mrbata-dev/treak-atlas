const integer = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export const formatElevation = (metres: number) =>
  `${integer.format(metres)} m`;

export const formatDistance = (km: number) => `${integer.format(km)} km`;

/** Precise when short, whole kilometres when long. */
export function formatRouteDistance(km: number) {
  if (km < 1) return `${Math.max(10, Math.round(km * 100) * 10)} m`;
  return km < 10 ? `${km.toFixed(1)} km` : formatDistance(km);
}

export function formatDuration(minutes: number) {
  const total = Math.max(1, Math.round(minutes));
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}
