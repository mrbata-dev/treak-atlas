import Link from "next/link";
import { AccountLink } from "@/components/account/account-link";
import { mainNav } from "@/config/site";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="shell flex h-16 items-center justify-between gap-6">
        <Logo className="text-primary" />
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {mainNav.map(({ label, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1">
          <AccountLink />
          <ThemeToggle />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
