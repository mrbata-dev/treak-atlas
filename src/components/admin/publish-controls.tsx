"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  publish,
  removeDestination,
  type ActionResult,
} from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import type { SavedKind } from "@/lib/validations/account";

function useAdminAction() {
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();
  const run = (action: () => Promise<ActionResult>, onDone?: () => void) =>
    startTransition(async () => {
      setError(undefined);
      const result = await action().catch(() => null);
      if (result?.ok) onDone?.();
      else setError(result?.message ?? "That didn’t work. Please try again.");
    });
  return { error, isPending, run };
}

type Props = { kind: SavedKind; slug: string; published: boolean };

export function PublishControls({ kind, slug, published }: Props) {
  const { error, isPending, run } = useAdminAction();
  return (
    <div className="mt-5">
      <p className="text-lg">
        {published
          ? "On the website."
          : "Hidden. Only admins can see it, here."}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          size="lg"
          variant={published ? "outline" : "default"}
          className="shadow-none"
          disabled={isPending}
          onClick={() =>
            run(() => publish({ kind, slug, published: !published }))
          }
        >
          {published ? "Hide from the website" : "Show on the website"}
        </Button>
        {published && (
          <Button asChild size="lg" variant="outline" className="shadow-none">
            <Link href={`/${kind}s/${slug}`}>View the page</Link>
          </Button>
        )}
      </div>
      <p role="status" className="mt-2 text-sm text-destructive">
        {error}
      </p>
    </div>
  );
}

export function DeleteDestination(props: { slug: string; name: string }) {
  const router = useRouter();
  const [isSure, setIsSure] = useState(false);
  const { error, isPending, run } = useAdminAction();
  return (
    <section className="mt-14 max-w-2xl border-t pt-10">
      <h2 className="font-display text-2xl font-medium">Delete this place</h2>
      <p className="mt-2 text-muted-foreground">
        This removes its text and any photo uploaded for it, and takes it off
        people’s saved lists. It can’t be undone.
      </p>
      <label className="mt-4 flex items-center gap-3 py-2">
        <input
          type="checkbox"
          className="size-5 accent-primary"
          checked={isSure}
          onChange={(event) => setIsSure(event.target.checked)}
        />
        Yes, delete {props.name} for good
      </label>
      <Button
        size="lg"
        variant="destructive"
        className="mt-3"
        disabled={!isSure || isPending}
        onClick={() =>
          run(
            () => removeDestination(props.slug),
            () => router.replace("/admin/destinations"),
          )
        }
      >
        Delete
      </Button>
      <p role="status" className="mt-2 text-sm text-destructive">
        {error}
      </p>
    </section>
  );
}
