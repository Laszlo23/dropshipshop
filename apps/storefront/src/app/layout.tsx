import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart-provider";
import { SiteHeader } from "@/components/site-header";
import { AgeGateModal } from "@/components/age-gate-modal";
import { TopBar } from "@/components/layout/top-bar";
import { MobileStickyBar } from "@/components/layout/mobile-sticky-bar";
import { SiteFooter } from "@/components/layout/site-footer";
import { validateStorefrontEnv } from "@/lib/env";
import { baseMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = baseMetadata();
validateStorefrontEnv();
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${playfair.variable} min-h-screen bg-[#09060e] bg-[radial-gradient(circle_at_10%_0%,rgba(159,72,255,0.18),transparent_40%),radial-gradient(circle_at_90%_10%,rgba(255,61,139,0.16),transparent_35%)] font-sans text-slate-100`}
      >
        <div className="grain-overlay">
          <CartProvider>
            <AgeGateModal />
            <TopBar />
            <SiteHeader />
            <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
            <MobileStickyBar />
            <SiteFooter />
          </CartProvider>
        </div>
      </body>
    </html>
  );
}
