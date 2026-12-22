import type { Metadata } from "next";
import {
  AdminHeading,
  AdminPage,
  ContentList,
} from "@/components/admin/admin-page";
import { requireAdmin } from "@/server/session";
import { listAdminHikes } from "@/services/admin-content-service";

export const metadata: Metadata = {
  title: "Edit hikes",
  robots: { index: false },
};

export default function AdminHikesPage() {
  return (
    <AdminPage>
      <Hikes />
    </AdminPage>
  );
}

async function Hikes() {
  await requireAdmin();
  const hikes = await listAdminHikes();
  return (
    <>
      <AdminHeading>Hikes</AdminHeading>
      <p className="mt-4 max-w-[60ch] text-muted-foreground">
        You can edit the text of a hike or hide it. Trail lines, distances and
        stops come from mapped paths, so they can’t be edited here.
      </p>
      <ContentList
        base="/admin/hikes"
        rows={hikes.map(({ region, ...hike }) => ({ ...hike, detail: region }))}
      />
    </>
  );
}
