import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminHeading, AdminPage } from "@/components/admin/admin-page";
import { HikeForm } from "@/components/admin/hike-form";
import { PublishControls } from "@/components/admin/publish-controls";
import { requireAdmin } from "@/server/session";
import { getAdminHike } from "@/services/admin-content-service";

export const metadata: Metadata = {
  title: "Edit a hike",
  robots: { index: false },
};

type Props = PageProps<"/admin/hikes/[slug]">;

export default function EditHikePage({ params }: Props) {
  return (
    <AdminPage>
      <EditHike params={params} />
    </AdminPage>
  );
}

async function EditHike({ params }: Pick<Props, "params">) {
  await requireAdmin();
  const hike = await getAdminHike((await params).slug);
  if (!hike) notFound();
  return (
    <>
      <AdminHeading>{hike.name}</AdminHeading>
      <PublishControls
        kind="hike"
        slug={hike.slug}
        published={hike.published}
      />
      <HikeForm hike={hike} />
    </>
  );
}
