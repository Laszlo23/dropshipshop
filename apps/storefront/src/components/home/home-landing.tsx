"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Heart, Lock, PackageCheck, Shield, Sparkles, Truck } from "lucide-react";
import { ProductGrid } from "@/components/product-grid";
import type { Product } from "@/lib/medusa";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { copy } from "@/lib/copy";

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 }
};

const trustBullets = [
  { icon: PackageCheck, text: "Discrete packaging" },
  { icon: Lock, text: "SSL-secured checkout" },
  { icon: Truck, text: "Fast tracked shipping" },
  { icon: Shield, text: "Easy returns policy" }
];

const testimonials = [
  "Beautiful packaging and completely private. Exactly what I wanted.",
  "Curated, premium quality and very clear checkout process.",
  "Zero judgement vibe and fast support responses."
];

const vibeTiles = [
  {
    title: "Soft & Slow",
    description: "Warm-up essentials for gentle, elegant exploration.",
    href: "/c/wellness",
    image:
      "https://images.unsplash.com/photo-1515377905703-c4788e51af15?q=80&w=1280&auto=format&fit=crop"
  },
  {
    title: "Confident Solo",
    description: "Premium solo picks for personal pleasure rituals.",
    href: "/c/vibrators",
    image:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1280&auto=format&fit=crop"
  },
  {
    title: "Playful Date Night",
    description: "Tasteful accessories for chemistry and connection.",
    href: "/c/lingerie",
    image:
      "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?q=80&w=1280&auto=format&fit=crop"
  },
  {
    title: "Luxury Recharge",
    description: "Wellness-led intimacy upgrades with premium feel.",
    href: "/c/wellness",
    image:
      "https://images.unsplash.com/photo-1521572267360-ee0c2909d518?q=80&w=1280&auto=format&fit=crop"
  },
  {
    title: "Couples Flow",
    description: "Curated products designed for shared pleasure.",
    href: "/c/vibrators",
    image:
      "https://images.unsplash.com/photo-1521119989659-a83eee488004?q=80&w=1280&auto=format&fit=crop"
  },
  {
    title: "After Dark Glam",
    description: "Sensual statement pieces with discreet delivery.",
    href: "/c/lingerie",
    image:
      "https://images.unsplash.com/photo-1518622358385-8ea7d0794bf6?q=80&w=1280&auto=format&fit=crop"
  }
];

export function HomeLanding({
  products
}: {
  products: Product[];
}) {
  return (
    <div className="space-y-20 pb-24 md:pb-0">
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#2a0f39] via-[#130a1f] to-[#09060e] p-8 shadow-[0_30px_120px_rgba(159,72,255,0.2)] md:p-12">
        <div className="pointer-events-none absolute -right-24 -top-20 h-72 w-72 rounded-full bg-fuchsia-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 opacity-10 mix-blend-soft-light [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:14px_14px]" />
        <motion.div initial="hidden" animate="show" variants={fadeInUp} transition={{ duration: 0.4 }} className="relative z-10 space-y-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs">
            <Sparkles className="h-3.5 w-3.5" />
            {copy.home.trustTagline}
          </p>
          <h1 className="max-w-3xl text-4xl font-semibold leading-tight md:text-6xl">
            {copy.home.heroTitle}
          </h1>
          <p className="max-w-2xl text-base text-muted-foreground md:text-lg">
            {copy.home.heroSubtitle}
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="#best-sellers-week">Shop Best Sellers</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="#shop-by-vibe">Browse Categories</Link>
            </Button>
            <Link href="/c/wellness" className="self-center text-sm text-muted-foreground hover:text-primary">
              Explore wellness picks →
            </Link>
          </div>
          <div className="grid gap-2 pt-2 sm:grid-cols-2 lg:grid-cols-4">
            {trustBullets.map(({ icon: Icon, text }) => (
              <div key={text} className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                <Icon className="h-4 w-4 text-primary" />
                <span>{text}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      <section id="best-sellers-week" className="space-y-6">
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold md:text-3xl">Best sellers this week</h2>
          <p className="text-muted-foreground">High-converting favorites trusted for quality, discreet delivery, and premium feel.</p>
        </div>
        <ProductGrid products={products.slice(0, 3)} />
      </section>

      <section id="shop-by-vibe" className="space-y-6">
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold md:text-3xl">Shop by vibe</h2>
          <p className="text-muted-foreground">Choose your mood and discover curated intimacy essentials in a judgement-free space.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {vibeTiles.map((tile, idx) => (
            <motion.div
              key={tile.title}
              initial="hidden"
              whileInView="show"
              whileHover={{ y: -6, scale: 1.01 }}
              viewport={{ once: true }}
              variants={fadeInUp}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
            >
              <Link
                href={tile.href}
                className="group relative block overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/10 to-white/5 p-5 hover:border-primary/40"
              >
                <div className="absolute inset-0">
                  <Image
                    src={tile.image}
                    alt={tile.title}
                    fill
                    className="object-cover opacity-30 transition-transform duration-500 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#09060e] via-[#130a1f]/80 to-transparent" />
                </div>
                <div className="relative">
                  <p className="text-lg font-medium">{tile.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{tile.description}</p>
                </div>
                <p className="mt-4 text-sm text-primary">Explore collection →</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <div className="space-y-2">
          <h2 className="text-2xl font-semibold md:text-3xl">New arrivals</h2>
          <p className="text-muted-foreground">Fresh additions to keep your routine exciting and elevated.</p>
        </div>
        <ProductGrid products={[...products].reverse().slice(0, 6)} />
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-semibold md:text-3xl">Starter kits</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["First Night Kit", "A tasteful entry set for beginners.", "/c/wellness"],
            ["Couples Spark Kit", "Shared-play essentials for connection.", "/c/vibrators"],
            ["After-Dark Luxe Kit", "Premium picks with elevated feel.", "/c/lingerie"]
          ].map(([title, desc, href]) => (
            <Card key={title} className="bg-white/5">
              <CardHeader>
                <CardTitle>{title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{desc}</p>
                <Link href={href} className="mt-3 inline-block text-sm text-primary hover:underline">
                  View kit →
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-semibold md:text-3xl">Featured collections</h2>
        <Tabs defaultValue="for-her">
          <TabsList>
            <TabsTrigger value="for-her">For Her</TabsTrigger>
            <TabsTrigger value="for-him">For Him</TabsTrigger>
            <TabsTrigger value="for-couples">For Couples</TabsTrigger>
            <TabsTrigger value="wellness">Wellness</TabsTrigger>
          </TabsList>
          <TabsContent value="for-her">
            <ProductGrid products={products.slice(0, 3)} />
          </TabsContent>
          <TabsContent value="for-him">
            <ProductGrid products={products.slice(0, 3)} />
          </TabsContent>
          <TabsContent value="for-couples">
            <ProductGrid products={products.slice(0, 3)} />
          </TabsContent>
          <TabsContent value="wellness">
            <ProductGrid products={products.slice(0, 3)} />
          </TabsContent>
        </Tabs>
      </section>

      <section className="space-y-6">
        <h2 className="text-2xl font-semibold md:text-3xl">Why VelvetBox</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            ["Discrete packaging", "Every parcel is plain and privacy-first."],
            ["Privacy by design", "Judgement-free shopping with secure checkout."],
            ["Curated quality", "Only vetted products with premium standards."],
            ["Secure checkout", "Trusted payment rails and encrypted data."]
          ].map(([title, copy]) => (
            <Card key={title}>
              <CardHeader>
                <CardTitle>{title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{copy}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-6">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold md:text-3xl">Loved by customers</h2>
          <p className="text-sm text-muted-foreground">4.9/5 average rating from verified shoppers.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {testimonials.map((entry, idx) => (
            <Card key={entry}>
              <CardHeader>
                <CardTitle className="text-base">
                  <span className="inline-flex items-center gap-1 text-amber-300">
                    {Array.from({ length: 5 }).map((_, starIdx) => (
                      <Heart key={`${idx}-${starIdx}`} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">“{entry}”</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold md:text-3xl">FAQ</h2>
        <Accordion type="single" collapsible className="rounded-2xl border border-white/10 bg-white/5 px-5">
          <AccordionItem value="shipping">
            <AccordionTrigger>How fast is shipping?</AccordionTrigger>
            <AccordionContent>Most orders ship within 24-48 hours, with tracked delivery options at checkout.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="discreet">
            <AccordionTrigger>Is packaging discreet?</AccordionTrigger>
            <AccordionContent>Yes. Orders arrive in plain outer packaging with no explicit product branding.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="returns">
            <AccordionTrigger>What is your return policy?</AccordionTrigger>
            <AccordionContent>Unopened eligible items can be returned under our policy window. See legal page for details.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="age">
            <AccordionTrigger>Is there an age restriction?</AccordionTrigger>
            <AccordionContent>You must be 18+ (or legal age in your jurisdiction) to browse and purchase.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="payment">
            <AccordionTrigger>Which payment methods are supported?</AccordionTrigger>
            <AccordionContent>Major cards and secure payment methods via Stripe Checkout.</AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>

      <section className="space-y-2 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
        <h3 className="font-medium">Popular in</h3>
        <p className="text-muted-foreground">
          <Link href="/c/vibrators" className="text-primary hover:underline">Vibrators</Link>,{" "}
          <Link href="/c/lingerie" className="text-primary hover:underline">Lingerie</Link>,{" "}
          <Link href="/c/wellness" className="text-primary hover:underline">Wellness</Link>.
        </p>
      </section>
    </div>
  );
}
