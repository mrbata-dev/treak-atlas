"use client";

import { Bookmark } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { updateSaved } from "@/app/saved/actions";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import {
  signInHref,
  type SavedKind,
  type SavedSlugs,
} from "@/lib/validations/account";

type Props = { kind: SavedKind; slug: string };

/** Pages are prebuilt for everyone, so the saved state loads afterwards. */
export function SaveButton({ kind, slug }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = authClient.useSession();
  const userId = session?.user.id;
  const [saved, setSaved] = useState(false);
  const [failed, setFailed] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    fetch("/api/saved", { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((slugs: SavedSlugs | null) => {
        if (slugs) setSaved(slugs[kind].includes(slug));
      })
      .catch(() => {
        // The button still works; it only can't show an earlier save.
      });
    return () => controller.abort();
  }, [userId, kind, slug]);

  function toggle() {
    startTransition(async () => {
      setFailed(false);
      const result = await updateSaved({ kind, slug, saved: !saved }).catch(
        () => "failed" as const,
      );
      if (result === "signed-out") router.push(signInHref(pathname));
      else if (result === "ok") setSaved(!saved);
      else setFailed(true);
    });
  }

  const isSaved = Boolean(userId) && saved;
  return (
    <div>
      <Button
        size="lg"
        variant="outline"
        className="w-full shadow-none"
        aria-pressed={isSaved}
        disabled={isPending}
        onClick={toggle}
      >
        <Bookmark className={isSaved ? "fill-current" : ""} aria-hidden />
        {isSaved ? "Saved" : "Save"}
      </Button>
      <p role="status" className="text-sm text-destructive">
        {failed && "That didn’t save. Please try again."}
      </p>
    </div>
  );
}
