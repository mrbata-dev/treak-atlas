import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/account/loading";
import {
  ChangePasswordForm,
  DeleteAccountForm,
  SignOutButton,
} from "@/components/account/account-settings";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/server/session";

export const metadata: Metadata = {
  title: "Your account",
  robots: { index: false },
};

export default function AccountPage() {
  return (
    <div className="shell py-12 lg:py-16">
      <h1 className="font-display text-5xl leading-none font-semibold tracking-[-0.02em]">
        Your account
      </h1>
      <Suspense fallback={<Loading />}>
        <Account />
      </Suspense>
    </div>
  );
}

async function Account() {
  const user = await requireUser("/account");
  return (
    <>
      <p className="mt-5 text-lg break-words">
        {user.name}, {user.email}
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Button asChild size="lg">
          <Link href="/saved">Saved hikes and places</Link>
        </Button>
        {user.isAdmin && (
          <Button asChild size="lg" variant="outline" className="shadow-none">
            <Link href="/admin">Admin</Link>
          </Button>
        )}
        <SignOutButton />
      </div>
      <div className="mt-14 grid gap-14 border-t pt-10 md:grid-cols-2 lg:gap-24">
        <section>
          <h2 className="mb-5 font-display text-3xl font-medium">
            Change your password
          </h2>
          <ChangePasswordForm />
        </section>
        <section>
          <h2 className="mb-3 font-display text-3xl font-medium">
            Delete your account
          </h2>
          <p className="mb-5 max-w-[50ch] text-muted-foreground">
            This removes your details and everything you saved, straight away.
            It can’t be undone.
          </p>
          <DeleteAccountForm />
        </section>
      </div>
    </>
  );
}
