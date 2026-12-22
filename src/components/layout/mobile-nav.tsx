"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { mainNav } from "@/config/site";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon-lg"
          className="md:hidden"
          aria-label="Open menu"
        >
          <Menu className="size-5" aria-hidden />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-4/5 max-w-sm">
        <SheetHeader>
          <SheetTitle className="font-display text-2xl">Menu</SheetTitle>
          <SheetDescription className="sr-only">
            Links to the main sections of TrekAtlas
          </SheetDescription>
        </SheetHeader>
        <nav aria-label="Mobile" className="px-4">
          <ul>
            {mainNav.map(({ label, href }) => (
              <li key={href} className="border-b">
                <Link
                  href={href}
                  onClick={() => setOpen(false)}
                  className="block py-4 text-lg font-medium"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </SheetContent>
    </Sheet>
  );
}
