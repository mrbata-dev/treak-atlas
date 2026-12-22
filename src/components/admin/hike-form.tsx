"use client";

import { saveHike } from "@/app/admin/actions";
import { FormField } from "./form-parts";
import { SaveBar } from "./save-bar";
import { useAdminForm } from "./use-admin-form";

type Props = {
  hike: {
    slug: string;
    name: string;
    summary: string;
    notice: string | null;
    version: string;
  };
};

export function HikeForm({ hike }: Props) {
  const { formRef, handleSubmit, isPending, result, errors } = useAdminForm(
    (form) => saveHike(form, hike.slug, hike.version),
  );
  return (
    <form
      ref={formRef}
      method="post"
      noValidate
      onSubmit={handleSubmit}
      className="mt-10 max-w-2xl space-y-6"
    >
      <FormField
        label="Name"
        name="name"
        required
        defaultValue={hike.name}
        error={errors.name}
      />
      <FormField
        as="textarea"
        label="Summary"
        name="summary"
        required
        rows={3}
        defaultValue={hike.summary}
        hint="40 to 160 characters."
        error={errors.summary}
      />
      <FormField
        as="textarea"
        label="Warning (optional)"
        name="notice"
        rows={3}
        defaultValue={hike.notice ?? ""}
        hint="Something to settle before planning, such as a closed trail or a restricted area."
        error={errors.notice}
      />
      <SaveBar label="Save changes" isPending={isPending} result={result} />
    </form>
  );
}
