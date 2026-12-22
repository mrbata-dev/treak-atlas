"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import {
  parseDestinationForm,
  parseHikeForm,
  type FieldErrors,
} from "@/lib/validations/admin-content";
import { requireAdmin } from "@/server/session";
import {
  createDestination,
  deleteDestination,
  setPublished,
  updateDestination,
  updateHike,
  type ChangeResult,
} from "@/services/admin-content-service";

/** Every action checks for an admin itself: hiding a page protects nothing. */

export type ActionResult =
  | { ok: true; slug: string }
  | { ok: false; message: string; errors?: FieldErrors };

const versionSchema = z.iso.datetime();
const slugSchema = z.string().max(100);
const publishSchema = z.object({
  kind: z.enum(["hike", "destination"]),
  slug: slugSchema,
  published: z.boolean(),
});

const messages = {
  taken: "Another place already has that web address. Change it and try again.",
  conflict:
    "Someone else changed this while you were editing. Copy anything you need, then reload the page.",
  missing: "This is no longer on the site.",
  published: "Hide this place before deleting it.",
};

const invalid = (errors: FieldErrors): ActionResult => ({
  ok: false,
  message: "Not saved. Check the highlighted fields.",
  errors,
});

/** Refreshes every public page that shows this kind of content. */
function finish(
  result: ChangeResult,
  kind: "hike" | "destination",
  slug: string,
): ActionResult {
  if (!result.ok) return { ok: false, message: messages[result.reason] };
  updateTag(`${kind}s`);
  return { ok: true, slug };
}

/** No version means a new place. */
export async function saveDestination(
  form: FormData,
  version: string | null,
): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = parseDestinationForm(form);
  if (!parsed.ok) return invalid(parsed.errors);
  const result =
    version === null
      ? await createDestination(admin.id, parsed.data)
      : await updateDestination(
          admin.id,
          parsed.data,
          versionSchema.parse(version),
        );
  return finish(result, "destination", parsed.data.slug);
}

export async function saveHike(
  form: FormData,
  slug: string,
  version: string,
): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = parseHikeForm(form);
  if (!parsed.ok) return invalid(parsed.errors);
  const result = await updateHike(
    admin.id,
    slugSchema.parse(slug),
    parsed.data,
    versionSchema.parse(version),
  );
  return finish(result, "hike", slug);
}

export async function publish(
  input: z.infer<typeof publishSchema>,
): Promise<ActionResult> {
  const admin = await requireAdmin();
  const { kind, slug, published } = publishSchema.parse(input);
  return finish(
    await setPublished(admin.id, kind, slug, published),
    kind,
    slug,
  );
}

export async function removeDestination(slug: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  const result = await deleteDestination(admin.id, slugSchema.parse(slug));
  return finish(result, "destination", slug);
}
