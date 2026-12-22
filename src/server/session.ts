import "server-only";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { signInHref } from "@/lib/validations/account";
import { getAuth } from "./auth";

/** The signed-in person, checked against the database once per request. */
export const getCurrentUser = cache(async () => {
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) return null;
  const { id, name, email, role, createdAt } = session.user;
  return { id, name, email, isAdmin: role === "admin", createdAt };
});

export async function requireUser(returnTo: string) {
  return (await getCurrentUser()) ?? redirect(signInHref(returnTo));
}

/** Others get "not found", so the page doesn't announce itself. */
export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user?.isAdmin) notFound();
  return user;
}
