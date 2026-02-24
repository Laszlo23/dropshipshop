import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { theme } from "@/lib/theme";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-white/10 bg-[#0c0712]">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-4">
        <div className="space-y-3">
          <p className="text-lg font-semibold">{theme.brand.name}</p>
          <p className="text-sm text-muted-foreground">
            Premium, judgement-free intimacy shopping with privacy-first fulfillment.
          </p>
        </div>
        <div className="space-y-3">
          <p className="text-sm font-semibold">Shop</p>
          <div className="grid gap-2 text-sm text-muted-foreground">
            <Link href="/c/vibrators">Vibrators</Link>
            <Link href="/c/lingerie">Lingerie</Link>
            <Link href="/c/wellness">Wellness</Link>
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-sm font-semibold">Policies</p>
          <div className="grid gap-2 text-sm text-muted-foreground">
            <Link href="/legal">Privacy</Link>
            <Link href="/legal">Terms</Link>
            <Link href="/legal">Shipping</Link>
            <Link href="/legal">Returns</Link>
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-sm font-semibold">Join updates</p>
          <p className="text-sm text-muted-foreground">
            Get private drops, wellness edits, and curated recommendations.
          </p>
          <div className="flex gap-2">
            <Input placeholder="Email address" type="email" aria-label="Newsletter email" />
            <Button variant="default" type="button">
              Join
            </Button>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {theme.brand.name}. Adults 18+ only.
      </div>
    </footer>
  );
}
