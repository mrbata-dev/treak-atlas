import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminHeading, AdminPage } from "@/components/admin/admin-page";
import { DestinationForm } from "@/components/admin/destination-form";
import {
  DeleteDestination,
  PublishControls,
} from "@/components/admin/publish-controls";
import { requireAdmin } from "@/server/session";
import { getAdminDestination } from "@/services/admin-content-service";

export const metadata: Metadata = {
  title: "Edit a destination",
  robots: { index: false },
};

type Props = PageProps<"/admin/destinations/[slug]">;

export default function EditDestinationPage({ params }: Props) {
  return (
    <AdminPage>
      <EditDestination params={params} />
    </AdminPage>
  );
}

async function EditDestination({ params }: Pick<Props, "params">) {
  await requireAdmin();
  const current = await getAdminDestination((await params).slug);
  if (!current) notFound();
  const { destination, published, version } = current;
  const { slug, name } = destination;
  return (
    <>
      <AdminHeading>{name}</AdminHeading>
      <PublishControls kind="destination" slug={slug} published={published} />
      <DestinationForm destination={destination} version={version} />
      {!published && <DeleteDestination slug={slug} name={name} />}
    </>
  );
}
