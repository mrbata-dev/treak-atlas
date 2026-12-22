import { isDeepStrictEqual } from "node:util";
import { del } from "@vercel/blob";
import { Prisma } from "@/generated/prisma/client";
import { isUploaded, shareImage } from "@/lib/photo-store";
import type { HikeText } from "@/lib/validations/admin-content";
import { getDb } from "@/server/db";
import { toDestination } from "@/server/destination-row";
import type { SavedKind } from "@/lib/validations/account";
import type { Destination } from "@/types/destination";

/** Changes to content. Callers must have checked that the person is an admin. */

export type ChangeResult =
  | { ok: true }
  | { ok: false; reason: "taken" | "conflict" | "missing" | "published" };

type Change = {
  userId: string;
  action: "added" | "edited" | "hid" | "showed" | "deleted";
  kind: SavedKind;
  slug: string;
  name: string;
  fields?: string[];
};

const record = (tx: Prisma.TransactionClient, change: Change) =>
  tx.contentChange.create({ data: change });

const missing = { ok: false, reason: "missing" } as const;
const conflict = { ok: false, reason: "conflict" } as const;
const done = { ok: true } as const;

export async function listAdminDestinations() {
  return getDb().destination.findMany({
    select: {
      slug: true,
      name: true,
      category: true,
      province: true,
      published: true,
    },
    orderBy: { name: "asc" },
  });
}

export async function getAdminDestination(slug: string) {
  const row = await getDb().destination.findUnique({ where: { slug } });
  if (!row) return null;
  return {
    destination: toDestination(row),
    published: row.published,
    version: row.updatedAt.toISOString(),
  };
}

export async function listAdminHikes() {
  return getDb().hike.findMany({
    select: { slug: true, name: true, region: true, published: true },
    orderBy: { name: "asc" },
  });
}

export async function getAdminHike(slug: string) {
  const row = await getDb().hike.findUnique({
    where: { slug },
    omit: { trail: true },
  });
  if (!row) return null;
  const { name, summary, notice, published } = row;
  const version = row.updatedAt.toISOString();
  return { slug, name, summary, notice, published, version };
}

export async function listRecentChanges(limit = 20) {
  return getDb().contentChange.findMany({
    take: limit,
    orderBy: { createdAt: "desc" },
    include: { user: { select: { name: true } } },
  });
}

/** Drops empty optional fields, which the database doesn't store either. */
const compact = (value: unknown) =>
  JSON.parse(JSON.stringify(value ?? null)) as unknown;

/** Empty optional fields are cleared, not left as they were. */
function toRow({ slug: _, coordinates, ...fields }: Destination) {
  return {
    ...fields,
    ...coordinates,
    nameNe: fields.nameNe ?? null,
    elevation: fields.elevation ?? null,
    elevationNote: fields.elevationNote ?? null,
  };
}

/** New places start hidden, so they can be checked before anyone sees them. */
export async function createDestination(
  userId: string,
  destination: Destination,
): Promise<ChangeResult> {
  const { slug, name } = destination;
  try {
    return await getDb().$transaction(async (tx) => {
      const last = await tx.destination.aggregate({ _max: { position: true } });
      await tx.destination.create({
        data: {
          slug,
          ...toRow(destination),
          position: (last._max.position ?? -1) + 1,
          published: false,
        },
      });
      const kind = "destination";
      await record(tx, { userId, action: "added", kind, slug, name });
      return done;
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    )
      return { ok: false, reason: "taken" };
    throw error;
  }
}

/** `version` is what the admin was looking at, so nobody's edit is lost. */
export async function updateDestination(
  userId: string,
  destination: Destination,
  version: string,
): Promise<ChangeResult> {
  const { slug, name } = destination;
  const current = await getAdminDestination(slug);
  if (!current) return missing;
  const before = current.destination;
  const fields = (Object.keys({ ...before, ...destination }) as never[]).filter(
    (field) =>
      !isDeepStrictEqual(compact(before[field]), compact(destination[field])),
  );
  const result = await getDb().$transaction(async (tx) => {
    const [row] = await tx.destination.updateManyAndReturn({
      where: { slug, updatedAt: version },
      data: toRow(destination),
      select: { slug: true },
    });
    if (!row) return conflict;
    const kind = "destination";
    await record(tx, { userId, action: "edited", kind, slug, name, fields });
    return done;
  });
  if (result.ok && before.photo.src !== destination.photo.src)
    await removeUnusedPhoto(before.photo.src);
  return result;
}

export async function updateHike(
  userId: string,
  slug: string,
  text: HikeText,
  version: string,
): Promise<ChangeResult> {
  const before = await getAdminHike(slug);
  if (!before) return missing;
  const fields = (["name", "summary", "notice"] as const).filter(
    (field) => before[field] !== text[field],
  );
  return getDb().$transaction(async (tx) => {
    const [row] = await tx.hike.updateManyAndReturn({
      where: { slug, updatedAt: version },
      data: text,
      select: { slug: true },
    });
    if (!row) return conflict;
    const { name } = text;
    const kind = "hike";
    await record(tx, { userId, action: "edited", kind, slug, name, fields });
    return done;
  });
}

export async function setPublished(
  userId: string,
  kind: SavedKind,
  slug: string,
  published: boolean,
): Promise<ChangeResult> {
  return getDb().$transaction(async (tx) => {
    const change = {
      where: { slug },
      data: { published },
      select: { name: true },
    };
    const [row] =
      kind === "hike"
        ? await tx.hike.updateManyAndReturn(change)
        : await tx.destination.updateManyAndReturn(change);
    if (!row) return missing;
    const action = published ? "showed" : "hid";
    await record(tx, { userId, action, kind, slug, name: row.name });
    return done;
  });
}

/** Only hidden places can be deleted, so one slip can't remove a live page. */
export async function deleteDestination(
  userId: string,
  slug: string,
): Promise<ChangeResult> {
  const current = await getAdminDestination(slug);
  if (!current) return missing;
  const result = await getDb().$transaction(async (tx) => {
    const { count } = await tx.destination.deleteMany({
      where: { slug, published: false },
    });
    if (count === 0) return { ok: false, reason: "published" } as const;
    const { name } = current.destination;
    const kind = "destination";
    await record(tx, { userId, action: "deleted", kind, slug, name });
    return done;
  });
  if (result.ok) await removeUnusedPhoto(current.destination.photo.src);
  return result;
}

/** A leftover file does no harm, so failing here must not undo the change. */
async function removeUnusedPhoto(src: string) {
  if (!isUploaded(src)) return;
  try {
    const uses = await getDb().destination.count({
      where: { photo: { path: ["src"], equals: src } },
    });
    if (uses === 0) await del([src, shareImage(src)]);
  } catch (error) {
    console.error("Could not remove an unused photo", error);
  }
}
