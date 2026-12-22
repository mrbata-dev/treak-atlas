"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="shell py-24 lg:py-36">
      <h1 className="font-display text-5xl font-semibold">
        This page didn’t load
      </h1>
      <p className="mt-4 max-w-prose text-lg text-muted-foreground">
        Something failed on our side. Try again, and if it keeps happening come
        back in a few minutes.
      </p>
      <Button size="lg" className="mt-8" onClick={() => retry()}>
        Try again
      </Button>
    </div>
  );
}
