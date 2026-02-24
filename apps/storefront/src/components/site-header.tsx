"use client";

import Link from "next/link";
import { Search, Star, UserRound } from "lucide-react";
import { CartDrawer } from "@/components/cart-drawer";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

const HEADER_CATEGORIES = [
  { label: "Vibratoren", href: "/c/vibrators" },
  { label: "Lingerie", href: "/c/lingerie" },
  { label: "Sex Toys", href: "/c/sex-toys" },
  { label: "Sex Puppets", href: "/c/sex-puppets" },
  { label: "Wellness", href: "/c/wellness" },
  { label: "Blog", href: "/blog" }
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#120a1bcc]/90 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex items-center gap-3 py-3">
          <Link href="/" className="mr-2 text-lg font-semibold">
            VelvetBox
          </Link>
          <div className="relative hidden flex-1 md:block">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input className="pl-9" placeholder="Search by vibe, category, or product" />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Badge className="hidden border-amber-300/30 bg-amber-400/10 text-xs text-amber-200 sm:inline-flex">
              <Star className="mr-1 h-3 w-3 fill-current" /> 4.9/5
            </Badge>
            <Badge className="border-white/20 bg-white/10 text-xs">18+</Badge>
            <Badge className="border-emerald-300/30 bg-emerald-400/10 text-xs text-emerald-200">
              Discrete packaging
            </Badge>
            <button className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/15">
              <UserRound className="h-4 w-4" />
              <span className="sr-only">Account</span>
            </button>
            <CartDrawer />
          </div>
        </div>
        <div className="scrollbar-none -mx-1 flex gap-1 overflow-x-auto pb-3">
          {HEADER_CATEGORIES.map((category) => (
            <Link
              key={category.href}
              href={category.href}
              className="whitespace-nowrap rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-muted-foreground transition hover:border-white/30 hover:bg-white/10 hover:text-foreground"
            >
              {category.label}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
