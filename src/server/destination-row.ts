import "server-only";
import type { Destination as DestinationRow } from "@/generated/prisma/client";
import { destinationSchema, type Destination } from "@/types/destination";

export function toDestination(row: DestinationRow): Destination {
  const { latitude, longitude } = row;
  return destinationSchema.parse({
    ...row,
    nameNe: row.nameNe ?? undefined,
    elevation: row.elevation ?? undefined,
    elevationNote: row.elevationNote ?? undefined,
    coordinates: { latitude, longitude },
  });
}
