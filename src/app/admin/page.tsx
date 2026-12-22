import type { Metadata } from "next";
import { AdminHeading, AdminPage } from "@/components/admin/admin-page";
import { requireAdmin } from "@/server/session";
import { listRecentChanges } from "@/services/admin-content-service";
import { getSiteCounts } from "@/services/admin-service";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default function OverviewPage() {
  return (
    <AdminPage>
      <Overview />
    </AdminPage>
  );
}

/** Names of stored fields, in the words the forms use. */
const fieldLabels: Record<string, string> = {
  nameNe: "Nepali name",
  coordinates: "location",
  elevation: "height",
  elevationNote: "height note",
  shortDescription: "short description",
  notice: "warning",
};

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kathmandu",
});

async function Overview() {
  await requireAdmin();
  const [counts, changes] = await Promise.all([
    getSiteCounts(),
    listRecentChanges(),
  ]);
  const rows = [
    ["Accounts", counts.people],
    ["Hikes and places saved", counts.saves],
    ["Hikes", counts.hikes],
    ["Destinations", counts.destinations],
  ] as const;
  return (
    <>
      <AdminHeading>Admin</AdminHeading>
      <dl className="mt-8 max-w-md divide-y border-y">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-3">
            <dt>{label}</dt>
            <dd className="font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mt-14 font-display text-3xl font-medium">
        Recent changes
      </h2>
      {changes.length === 0 ? (
        <p className="mt-3 text-muted-foreground">
          Nothing yet. Edits to destinations and hikes will be listed here.
        </p>
      ) : (
        <ul className="mt-4 divide-y border-y">
          {changes.map(({ id, user, action, name, fields, createdAt }) => (
            <li key={id} className="grid gap-x-6 py-3 sm:grid-cols-[1fr_auto]">
              <span>
                {user?.name ?? "A former admin"} {action} <b>{name}</b>
                {fields.length > 0 &&
                  `: ${fields.map((field) => fieldLabels[field] ?? field).join(", ")}`}
              </span>
              <span className="text-sm text-muted-foreground tabular-nums">
                {timeFormat.format(createdAt)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
