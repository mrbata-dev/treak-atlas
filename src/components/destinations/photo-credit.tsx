import type { Photo } from "@/types/destination";

/** Attribution required by the Creative Commons licences on our photographs. */
export function PhotoCredit({ photo }: { photo: Photo }) {
  return (
    <>
      <a
        href={photo.sourceUrl}
        target="_blank"
        rel="noreferrer"
        className="underline"
      >
        Photo
      </a>{" "}
      by {photo.author},{" "}
      {photo.licenseUrl ? (
        <a
          href={photo.licenseUrl}
          target="_blank"
          rel="license noreferrer"
          className="underline"
        >
          {photo.license}
        </a>
      ) : (
        photo.license
      )}
      , cropped and resized
    </>
  );
}
