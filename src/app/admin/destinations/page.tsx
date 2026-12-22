import type { Metadata } from "next";
import Link from "next/link";
import {
  AdminHeading,
  AdminPage,
  ContentList,
} from "@/components/admin/admin-page";
import { Button } from "@/components/ui/button";
import { categoryNouns, provinceLabels } from "@/content/taxonomy";
import { requireAdmin } from "@/server/session";
import { listAdminDestinations } from "@/services/admin-content-service";
import type { CategorySlug, ProvinceSlug } from "@/types/destination";

export const metadata: Metadata = {
  title: "Edit destinations",
  robots: { index: false },
};

export default function AdminDestinationsPage() {
  return (
    <AdminPage>
      <Destinations />
    </AdminPage>
  );
}

async function Destinations() {
  await requireAdmin();
  const destinations = await listAdminDestinations();
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <AdminHeading>Destinations</AdminHeading>
        <Button asChild size="lg">
          <Link href="/admin/destinations/new">Add a destination</Link>
        </Button>
      </div>
      <ContentList
        base="/admin/destinations"
        rows={destinations.map(({ category, province, ...place }) => ({
          ...place,
          detail: `${categoryNouns[category as CategorySlug]}, ${provinceLabels[province as ProvinceSlug]}`,
        }))}
      />
    </>
  );
}
