"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { MIN_PASSWORD } from "@/lib/validations/account";
import { AccountForm } from "./account-form";
import { Field } from "./field";

export function SignOutButton() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  return (
    <Button
      size="lg"
      variant="outline"
      className="shadow-none"
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          const { error } = await authClient.signOut();
          if (!error) router.replace("/");
        })
      }
    >
      Sign out
    </Button>
  );
}

export function ChangePasswordForm() {
  return (
    <AccountForm
      submitLabel="Change password"
      pendingLabel="Changing password…"
      send={(value) =>
        authClient.changePassword({
          currentPassword: value("current"),
          newPassword: value("new"),
          revokeOtherSessions: true,
        })
      }
      onSuccess={() => "Password changed. Other devices are signed out."}
    >
      <Field
        label="Current password"
        name="current"
        type="password"
        autoComplete="current-password"
      />
      <Field
        label="New password"
        name="new"
        type="password"
        autoComplete="new-password"
        minLength={MIN_PASSWORD}
        maxLength={128}
        hint={`At least ${MIN_PASSWORD} characters.`}
      />
    </AccountForm>
  );
}

export function DeleteAccountForm() {
  const router = useRouter();
  return (
    <AccountForm
      submitLabel="Delete my account"
      pendingLabel="Deleting account…"
      destructive
      send={(value) => authClient.deleteUser({ password: value("password") })}
      onSuccess={() => router.replace("/")}
    >
      <Field
        label="Your password"
        name="password"
        type="password"
        autoComplete="current-password"
      />
    </AccountForm>
  );
}
