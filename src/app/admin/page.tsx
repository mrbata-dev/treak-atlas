import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/account/loading";
import { requireAdmin } from "@/server/session";
import { getSiteCounts } from "@/services/admin-service";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default function AdminPage() {
  return (
    <div className="shell py-12 lg:py-16">
      <Suspense fallback={<Loading />}>
        <Overview />
      </Suspense>
    </div>
  );
}

async function Overview() {
  await requireAdmin();
  const counts = await getSiteCounts();
  const rows = [
    ["Accounts", counts.people],
    ["Hikes and places saved", counts.saves],
    ["Hikes on the site", counts.hikes],
    ["Destinations on the site", counts.destinations],
  ] as const;
  return (
    <>
      <h1 className="font-display text-5xl leading-none font-semibold tracking-[-0.02em]">
        Admin
      </h1>
      <dl className="mt-8 max-w-md divide-y border-y">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 py-3">
            <dt>{label}</dt>
            <dd className="font-medium tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
