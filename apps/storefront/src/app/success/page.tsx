import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo/metadata";
import { SuccessClient } from "./success-client";

export const metadata: Metadata = buildMetadata({
  title: "Order Confirmed",
  description: "Your VelvetBox order is confirmed and processing.",
  path: "/success"
});

export default async function SuccessPage({
  searchParams
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id: sessionId } = await searchParams;
  return <SuccessClient sessionId={sessionId} />;
}
