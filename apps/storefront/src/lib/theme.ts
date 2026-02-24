export const theme = {
  brand: {
    name: "VelvetBox",
    supportEmail: "support@velvetbox.co",
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3001"
  },
  colors: {
    velvet: "#0d0614",
    plum: "#2b1336",
    neonRose: "#ff3d8b",
    neonViolet: "#9f48ff",
    champagne: "#f3d9b1"
  },
  typography: {
    heading: "tracking-tight font-semibold",
    body: "text-sm leading-relaxed text-muted-foreground"
  },
  spacing: {
    section: "py-14 md:py-20",
    container: "mx-auto max-w-6xl px-4"
  }
} as const;
