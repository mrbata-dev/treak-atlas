import { randomUUID } from "node:crypto";
import { put } from "@vercel/blob";
import sharp, { type OutputInfo } from "sharp";
import { shareImage } from "@/lib/photo-store";

/** Vercel refuses larger requests, so the form shrinks photos before sending. */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const MIN_WIDTH = 1200;
const MIN_HEIGHT = 630;

export type UploadedPhoto = { src: string; width: number; height: number };
export type UploadError = "not-an-image" | "too-small";

/**
 * Stores a photo and its share image. Both are drawn again from the pixels, so
 * nothing hidden in the file is kept, including the camera's location.
 */
export async function storePhoto(
  file: Buffer,
): Promise<UploadedPhoto | UploadError> {
  let photo: { data: Buffer; info: OutputInfo };
  let share: Buffer;
  try {
    const image = sharp(file, { limitInputPixels: 50_000_000 });
    const { format } = await image.metadata();
    if (!["jpeg", "png", "webp"].includes(format ?? "")) return "not-an-image";
    const upright = image.autoOrient();
    photo = await upright
      .clone()
      .resize({ width: 1920, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toBuffer({ resolveWithObject: true });
    if (photo.info.width < MIN_WIDTH || photo.info.height < MIN_HEIGHT)
      return "too-small";
    share = await upright
      .clone()
      .resize(1200, 630, { fit: "cover", position: "attention" })
      .jpeg({ quality: 72, mozjpeg: true })
      .toBuffer();
  } catch {
    return "not-an-image";
  }

  const path = `destinations/${randomUUID()}.webp`;
  const options = { access: "public", addRandomSuffix: false } as const;
  const [{ url }] = await Promise.all([
    put(path, photo.data, { ...options, contentType: "image/webp" }),
    put(shareImage(`https://x/${path}`).slice("https://x/".length), share, {
      ...options,
      contentType: "image/jpeg",
    }),
  ]);
  return { src: url, width: photo.info.width, height: photo.info.height };
}
