"use client";

import { useRef, useState, useTransition } from "react";
import type { ActionResult } from "@/app/admin/actions";

const failed: ActionResult = {
  ok: false,
  message: "Not saved: something went wrong on our side. Please try again.",
};

/** Submits by hand, because a form action would clear the fields on an error. */
export function useAdminForm(
  save: (form: FormData) => Promise<ActionResult>,
  onSaved?: (slug: string) => void,
) {
  const formRef = useRef<HTMLFormElement>(null);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(async () => {
      const next = await save(data).catch(() => failed);
      setResult(next);
      if (next.ok) onSaved?.(next.slug);
      else
        requestAnimationFrame(() =>
          formRef.current
            ?.querySelector<HTMLElement>("[aria-invalid=true]")
            ?.focus(),
        );
    });
  }

  const errors = (result && !result.ok && result.errors) || {};
  return { formRef, handleSubmit, isPending, result, errors };
}
