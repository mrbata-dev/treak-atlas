import Link from "next/link";
import { mainNav, siteConfig } from "@/config/site";
import { Logo } from "./logo";

const linkClass =
  "text-cream/80 hover:text-cream inline-block py-1.5 text-sm underline-offset-4 hover:underline";

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-forest text-cream dark:border-t">
      <div className="shell grid gap-10 py-14 md:grid-cols-[1fr_auto_auto] md:gap-20">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm text-cream/80">
            {siteConfig.tagline}
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="space-y-1">
            {mainNav.map(({ label, href }) => (
              <li key={href}>
                <Link href={href} className={linkClass}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="max-w-xs">
          <Link href="/sources" className={linkClass}>
            Sources and photo credits
          </Link>
          <br />
          <Link href="/privacy" className={linkClass}>
            Privacy
          </Link>
          <p className="mt-2 text-sm text-cream/80">
            Province boundaries: Survey Department of Nepal via geoBoundaries,
            CC BY 3.0 IGO, simplified.
          </p>
        </div>
      </div>
    </footer>
  );
}
