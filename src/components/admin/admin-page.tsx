import Link from "next/link";
import { Suspense } from "react";
import { Loading } from "@/components/account/loading";

/** Frame for admin pages. It doesn't check access: each page's content does. */
export function AdminPage({ children }: { children: React.ReactNode }) {
  return (
    <div className="shell py-10 lg:py-12">
      <nav aria-label="Admin" className="mb-8 border-b pb-3">
        <ul className="flex flex-wrap gap-x-6">
          {[
            ["Overview", "/admin"],
            ["Destinations", "/admin/destinations"],
            ["Hikes", "/admin/hikes"],
          ].map(([label, href]) => (
            <li key={href}>
              <Link
                href={href}
                className="inline-block py-1.5 text-sm font-medium underline-offset-4 hover:underline"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <Suspense fallback={<Loading />}>{children}</Suspense>
    </div>
  );
}

export function AdminHeading({ children }: { children: React.ReactNode }) {
  return (
    <h1 className="font-display text-5xl leading-none font-semibold tracking-[-0.02em]">
      {children}
    </h1>
  );
}

type Row = { slug: string; name: string; detail: string; published: boolean };

export function ContentList(props: { base: string; rows: Row[] }) {
  return (
    <ul className="mt-8 divide-y border-y">
      {props.rows.map(({ slug, name, detail, published }) => (
        <li key={slug}>
          <Link
            href={`${props.base}/${slug}`}
            className="group grid gap-x-6 py-3 sm:grid-cols-[1fr_1fr_6rem]"
          >
            <span className="font-medium underline-offset-4 group-hover:underline">
              {name}
            </span>
            <span className="text-sm text-muted-foreground">{detail}</span>
            {!published && <span className="text-sm font-medium">Hidden</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
