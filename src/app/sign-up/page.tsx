import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Loading } from "@/components/account/loading";
import { SignUpForm } from "@/components/account/auth-forms";
import { safeReturnPath } from "@/lib/validations/account";
import { getCurrentUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Create an account",
  robots: { index: false },
};

type Props = PageProps<"/sign-up">;

export default function SignUpPage({ searchParams }: Props) {
  return (
    <div className="shell py-12 lg:py-20">
      <div className="mx-auto max-w-sm">
        <h1 className="font-display text-4xl font-semibold">
          Create an account
        </h1>
        <p className="mt-3 text-muted-foreground">
          Save hikes and places, and find them on any device.
        </p>
        <Suspense fallback={<Loading />}>
          <Form searchParams={searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function Form({ searchParams }: Pick<Props, "searchParams">) {
  const returnTo = safeReturnPath((await searchParams).next);
  if (await getCurrentUser()) redirect(returnTo);
  return (
    <div className="mt-8">
      <SignUpForm returnTo={returnTo} />
      <p className="mt-4 text-sm">
        Already have an account?{" "}
        <Link
          href={`/sign-in?next=${encodeURIComponent(returnTo)}`}
          className="text-primary underline"
        >
          Sign in
        </Link>
      </p>
      <p className="mt-2 text-sm text-muted-foreground">
        See{" "}
        <Link href="/privacy" className="underline">
          what we store
        </Link>
        .
      </p>
    </div>
  );
}
