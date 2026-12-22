import { Button } from "@/components/ui/button";
import type { ActionResult } from "@/app/admin/actions";
import { cn } from "@/lib/utils";

type Props = {
  label: string;
  isPending: boolean;
  result: ActionResult | null;
};

/** Stays in view, since the forms are longer than a screen. */
export function SaveBar({ label, isPending, result }: Props) {
  return (
    <div className="sticky bottom-0 z-10 flex flex-wrap items-center gap-4 border-t bg-background py-4">
      <Button type="submit" size="lg" className="h-11" disabled={isPending}>
        {isPending ? "Saving…" : label}
      </Button>
      <p
        role="status"
        className={cn(
          "min-w-0 flex-1 text-sm font-medium",
          result && !result.ok && "text-destructive",
        )}
      >
        {!isPending && result && (result.ok ? "Saved." : result.message)}
      </p>
    </div>
  );
}
