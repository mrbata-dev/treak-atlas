"use client";

import { useState } from "react";
import { saveDestination } from "@/app/admin/actions";
import { categoryNouns, provinceLabels } from "@/content/taxonomy";
import { suggestSlug } from "@/lib/slug";
import type { Destination } from "@/types/destination";
import { FormField, FormSection } from "./form-parts";
import { LocationField } from "./location-field";
import { PhotoField } from "./photo-field";
import { SaveBar } from "./save-bar";
import { SourcesField } from "./sources-field";
import { useAdminForm } from "./use-admin-form";

/** Leave both out for a new place. */
type Props = { destination?: Destination; version?: string };

const options = (labels: Record<string, string>) => [
  <option key="" value="" disabled>
    Choose one
  </option>,
  ...Object.entries(labels).map(([value, label]) => (
    <option key={value} value={value}>
      {label}
    </option>
  )),
];

export function DestinationForm({ destination: place, version }: Props) {
  const [slug, setSlug] = useState("");
  const [isSlugEdited, setIsSlugEdited] = useState(false);
  const { formRef, handleSubmit, isPending, result, errors } = useAdminForm(
    (form) => saveDestination(form, version ?? null),
    (saved) => {
      // A full page load, so the next "Add a destination" starts empty: Next.js
      // keeps recently visited pages, with whatever was typed in them.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      if (!place) window.location.assign(`/admin/destinations/${saved}`);
    },
  );

  return (
    <form
      ref={formRef}
      method="post"
      noValidate
      onSubmit={handleSubmit}
      className="mt-8"
    >
      <FormSection title="Name">
        <FormField
          label="Name"
          name="name"
          required
          defaultValue={place?.name}
          onChange={(event) => {
            if (!isSlugEdited) setSlug(suggestSlug(event.target.value));
          }}
          error={errors.name}
        />
        <FormField
          label="Name in Nepali (optional)"
          name="nameNe"
          lang="ne"
          defaultValue={place?.nameNe}
          error={errors.nameNe}
        />
        {place ? (
          <input type="hidden" name="slug" value={place.slug} />
        ) : (
          <FormField
            label="Web address"
            name="slug"
            required
            value={slug}
            onChange={(event) => {
              setSlug(event.target.value);
              setIsSlugEdited(true);
            }}
            hint={`The page will be at /destinations/${slug || "…"}. This can’t be changed later, because links to it would break.`}
            error={errors.slug}
          />
        )}
        <FormField
          as="select"
          label="Category"
          name="category"
          required
          defaultValue={place?.category ?? ""}
          error={errors.category}
        >
          {options(categoryNouns)}
        </FormField>
      </FormSection>

      <FormSection title="Location">
        <LocationField
          initial={place?.coordinates}
          error={errors.coordinates}
        />
        <FormField
          as="select"
          label="Province"
          name="province"
          required
          defaultValue={place?.province ?? ""}
          error={errors.province}
        >
          {options(provinceLabels)}
        </FormField>
        <FormField
          label="Districts"
          name="districts"
          required
          defaultValue={place?.districts.join(", ")}
          hint="Put commas between them, the main one first."
          error={errors.districts}
        />
        <FormField
          label="Height in metres (optional)"
          name="elevation"
          type="number"
          step="any"
          defaultValue={place?.elevation}
          hint="Leave empty for an area that covers a range of heights."
          error={errors.elevation}
        />
        <FormField
          label="Note about the height (optional)"
          name="elevationNote"
          defaultValue={place?.elevationNote}
          error={errors.elevationNote}
        />
      </FormSection>

      <FormSection title="Text">
        <FormField
          as="textarea"
          label="Short description"
          name="shortDescription"
          required
          rows={2}
          defaultValue={place?.shortDescription}
          hint="70 to 160 characters. Google shows this under the page title."
          error={errors.shortDescription}
        />
        <FormField
          as="textarea"
          label="Description"
          name="description"
          required
          rows={10}
          defaultValue={place?.description.join("\n\n")}
          hint="Leave an empty line between paragraphs."
          error={errors.description}
        />
        <FormField
          as="textarea"
          label="Highlights"
          name="highlights"
          required
          rows={4}
          defaultValue={place?.highlights.join("\n")}
          hint="One on each line."
          error={errors.highlights}
        />
      </FormSection>

      <FormSection title="Photo">
        <PhotoField initial={place?.photo} errors={errors} />
      </FormSection>

      <FormSection title="Sources">
        <SourcesField initial={place?.sources} error={errors.sources} />
      </FormSection>

      <SaveBar
        label={place ? "Save changes" : "Add as hidden"}
        isPending={isPending}
        result={result}
      />
    </form>
  );
}
