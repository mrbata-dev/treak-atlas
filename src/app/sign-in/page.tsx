import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Loading } from "@/components/account/loading";
import { SignInForm } from "@/components/account/auth-forms";
import { safeReturnPath } from "@/lib/validations/account";
import { getCurrentUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false },
};

type Props = PageProps<"/sign-in">;

export default function SignInPage({ searchParams }: Props) {
  return (
    <div className="shell py-12 lg:py-20">
      <div className="mx-auto max-w-sm">
        <h1 className="font-display text-4xl font-semibold">Sign in</h1>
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
      <SignInForm returnTo={returnTo} />
      <p className="mt-4 text-sm">
        New to TrekAtlas?{" "}
        <Link
          href={`/sign-up?next=${encodeURIComponent(returnTo)}`}
          className="text-primary underline"
        >
          Create an account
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
