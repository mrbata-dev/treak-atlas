import type { Metadata } from "next";
import { AdminHeading, AdminPage } from "@/components/admin/admin-page";
import { DestinationForm } from "@/components/admin/destination-form";
import { requireAdmin } from "@/server/session";

export const metadata: Metadata = {
  title: "Add a destination",
  robots: { index: false },
};

export default function NewDestinationPage() {
  return (
    <AdminPage>
      <NewDestination />
    </AdminPage>
  );
}

async function NewDestination() {
  await requireAdmin();
  return (
    <>
      <AdminHeading>Add a destination</AdminHeading>
      <p className="mt-4 max-w-[60ch] text-muted-foreground">
        It starts hidden, so you can check it before showing it on the website.
      </p>
      <DestinationForm />
    </>
  );
}
