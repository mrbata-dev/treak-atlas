"use server";

import { createRateLimiter } from "@/lib/rate-limit";
import { savedItemSchema, type SavedItem } from "@/lib/validations/account";
import { getCurrentUser } from "@/server/session";
import { setSaved } from "@/services/saved-service";

const isAllowed = createRateLimiter(60, 60_000);

export type SaveResult = "ok" | "signed-out" | "failed";

export async function updateSaved(input: SavedItem): Promise<SaveResult> {
  const item = savedItemSchema.safeParse(input);
  if (!item.success) return "failed";
  const user = await getCurrentUser();
  if (!user) return "signed-out";
  if (!isAllowed(user.id)) return "failed";
  return (await setSaved(user.id, item.data)) ? "ok" : "failed";
}
