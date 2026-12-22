/** Uploaded photos live in Vercel Blob. The store's address is in its token. */
export function photoHost(token = process.env.BLOB_READ_WRITE_TOKEN) {
  const id = token?.match(/^vercel_blob_rw_([A-Za-z0-9]+)_/)?.[1];
  return id ? `${id.toLowerCase()}.public.blob.vercel-storage.com` : null;
}

export const isUploaded = (src: string) => src.startsWith("https://");

/** Every photo has a 1200 by 630 copy beside it for link previews. */
export function shareImage(src: string) {
  return isUploaded(src)
    ? src.replace(/\.webp$/, "-share.jpg")
    : src.replace("/images/destinations/", "/og/").replace(/\.webp$/, ".jpg");
}
