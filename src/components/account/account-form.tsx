"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { accountErrorMessage } from "@/lib/validations/account";

type Result = { error: { code?: string; status: number } | null };

type Props = {
  submitLabel: string;
  pendingLabel: string;
  destructive?: boolean;
  /** Sends the form. A thrown error counts as a failure on our side. */
  send: (values: (name: string) => string) => Promise<Result>;
  /** Runs after success, and may return a message to show. */
  onSuccess: () => string | void;
  children: React.ReactNode;
};

export function AccountForm(props: Props) {
  const [error, setError] = useState<string>();
  const [message, setMessage] = useState<string>();
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    startTransition(async () => {
      setError(undefined);
      setMessage(undefined);
      const { error } = await props
        .send((name) => String(data.get(name) ?? ""))
        .catch(() => ({ error: { status: 500 } }));
      if (error) return setError(accountErrorMessage(error));
      form.reset();
      setMessage(props.onSuccess() ?? undefined);
    });
  }

  return (
    // "post" keeps passwords out of the address if this is sent before the
    // page's script has loaded.
    <form method="post" onSubmit={handleSubmit} className="space-y-5">
      {props.children}
      {error && (
        <p role="alert" className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
      <Button
        type="submit"
        size="lg"
        variant={props.destructive ? "destructive" : "default"}
        className="h-11 w-full"
        disabled={isPending}
      >
        {isPending ? props.pendingLabel : props.submitLabel}
      </Button>
      <p role="status" className="text-sm">
        {message}
      </p>
    </form>
  );
}
