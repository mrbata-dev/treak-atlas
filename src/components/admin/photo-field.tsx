"use client";

import Image from "next/image";
import { useId, useState, useTransition } from "react";
import { shrinkPhoto } from "@/lib/shrink-photo";
import { photoLicenses } from "@/lib/validations/photo-licenses";
import type { FieldErrors } from "@/lib/validations/admin-content";
import type { Photo } from "@/types/destination";
import { FieldError, FormField } from "./form-parts";

const uploadErrors: Record<string, string> = {
  "not-an-image": "That file isn’t a photo we can read. Use a JPEG or PNG.",
  "too-small": "That photo is too small. Use one at least 1,200 by 630 pixels.",
  "too-large": "That photo is too large. Use a smaller one.",
  "too-many": "Too many uploads. Wait a minute, then try again.",
};

type Uploaded = Pick<Photo, "src" | "width" | "height">;

export function PhotoField(props: { initial?: Photo; errors: FieldErrors }) {
  const { initial, errors } = props;
  const id = useId();
  const [photo, setPhoto] = useState<Uploaded | undefined>(initial);
  const [message, setMessage] = useState<string>();
  const [isPending, startTransition] = useTransition();

  function upload(file: File | undefined) {
    if (!file) return;
    startTransition(async () => {
      setMessage(undefined);
      const body = await shrinkPhoto(file).catch(() => null);
      if (!body) return setMessage(uploadErrors["not-an-image"]);
      try {
        const response = await fetch("/api/admin/photos", {
          method: "POST",
          body,
        });
        const result = await response.json();
        if (response.ok) setPhoto(result);
        else setMessage(uploadErrors[result.error] ?? "Couldn’t upload that.");
      } catch {
        setMessage(
          "Couldn’t upload that. Check your connection and try again.",
        );
      }
    });
  }

  const error = message ?? errors["photo.src"];
  const isReplaced = photo?.src !== initial?.src;
  return (
    <div className="space-y-6">
      <div>
        {photo && (
          <div className="relative mb-4 aspect-[2/1] overflow-hidden rounded-lg bg-muted">
            <Image
              src={photo.src}
              alt="The chosen photo"
              fill
              sizes="(min-width: 768px) 42rem, 92vw"
              className="object-cover"
            />
          </div>
        )}
        <label htmlFor={id} className="text-sm font-medium">
          {photo ? "Replace the photo" : "Choose a photo"}
        </label>
        <input
          id={id}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={isPending}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-hint`}
          onChange={(event) => upload(event.target.files?.[0])}
          className="mt-1.5 block w-full text-sm file:mr-4 file:h-11 file:rounded-md file:border-0 file:bg-secondary file:px-4 file:font-medium file:text-secondary-foreground"
        />
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted-foreground">
          Landscape works best, at least 1,200 pixels wide.
        </p>
        <p role="status" className="mt-1.5 text-sm">
          {isPending && "Uploading…"}
          {!isPending && !error && isReplaced && "Uploaded. Save to use it."}
        </p>
        {error && <FieldError>{error}</FieldError>}
        <input type="hidden" name="photoSrc" value={photo?.src ?? ""} />
        <input type="hidden" name="photoWidth" value={photo?.width ?? ""} />
        <input type="hidden" name="photoHeight" value={photo?.height ?? ""} />
      </div>
      <FormField
        label="What the photo shows"
        name="alt"
        required
        defaultValue={initial?.alt}
        hint="Read aloud to people who can’t see it, and used by search engines."
        error={errors["photo.alt"]}
      />
      <FormField
        label="Photographer"
        name="author"
        required
        defaultValue={initial?.author}
        error={errors["photo.author"]}
      />
      <FormField
        as="select"
        label="Permission to use it"
        name="license"
        required
        defaultValue={initial?.license ?? ""}
        hint="Only use photos you took, have permission for, or that carry one of these licences."
        error={errors["photo.license"]}
      >
        <option value="" disabled>
          Choose one
        </option>
        {photoLicenses.map(({ name, label }) => (
          <option key={name} value={name}>
            {label ?? name}
          </option>
        ))}
      </FormField>
      <FormField
        label="Link to the original photo"
        name="photoSourceUrl"
        type="url"
        defaultValue={initial?.sourceUrl}
        hint="Needed for CC licences."
        error={errors["photo.sourceUrl"]}
      />
    </div>
  );
}
