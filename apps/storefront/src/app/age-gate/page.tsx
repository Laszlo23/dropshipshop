import Link from "next/link";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Age Confirmation",
  description: "Confirm legal age to access VelvetBox products.",
  path: "/age-gate"
});

export default function AgeGatePage() {
  return (
    <div className="mx-auto max-w-2xl space-y-4 rounded-lg border p-8 text-center">
      <h1 className="text-2xl font-semibold">Adults only</h1>
      <p className="text-muted-foreground">
        This store contains age-restricted products. Confirm your legal age to continue.
      </p>
      <p className="text-sm text-muted-foreground">
        The confirmation modal appears automatically. If you already confirmed, return to{" "}
        <Link href="/" className="underline">
          home
        </Link>
        .
      </p>
    </div>
  );
}
