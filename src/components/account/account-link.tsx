"use client";

import { UserRound } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function AccountLink() {
  const { data: session } = authClient.useSession();
  const label = session ? "Account" : "Sign in";
  return (
    <Button asChild variant="ghost" className="h-10 px-2.5 md:min-w-24">
      <Link href={session ? "/account" : "/sign-in"} prefetch={false}>
        <UserRound className="size-5" aria-hidden />
        <span className="sr-only md:not-sr-only">{label}</span>
      </Link>
    </Button>
  );
}
