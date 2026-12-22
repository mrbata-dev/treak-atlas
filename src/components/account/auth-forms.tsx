"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { MIN_PASSWORD } from "@/lib/validations/account";
import { AccountForm } from "./account-form";
import { Field } from "./field";

const emailField = (
  <Field label="Email" name="email" type="email" autoComplete="email" />
);

export function SignInForm({ returnTo }: { returnTo: string }) {
  const router = useRouter();
  return (
    <AccountForm
      submitLabel="Sign in"
      pendingLabel="Signing in…"
      send={(value) =>
        authClient.signIn.email({
          email: value("email"),
          password: value("password"),
        })
      }
      onSuccess={() => router.replace(returnTo)}
    >
      {emailField}
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
      />
    </AccountForm>
  );
}

export function SignUpForm({ returnTo }: { returnTo: string }) {
  const router = useRouter();
  return (
    <AccountForm
      submitLabel="Create account"
      pendingLabel="Creating account…"
      send={(value) =>
        authClient.signUp.email({
          name: value("name").trim(),
          email: value("email"),
          password: value("password"),
        })
      }
      onSuccess={() => router.replace(returnTo)}
    >
      <Field label="Name" name="name" autoComplete="name" maxLength={80} />
      {emailField}
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={MIN_PASSWORD}
        maxLength={128}
        hint={`At least ${MIN_PASSWORD} characters. We can’t reset a forgotten password by email yet, so keep it somewhere safe.`}
      />
    </AccountForm>
  );
}
