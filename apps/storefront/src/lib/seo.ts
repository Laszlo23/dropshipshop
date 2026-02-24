import type { Metadata } from "next";
import { theme } from "@/lib/theme";

type BuildMetadataInput = {
  title: string;
  description: string;
  path?: string;
  images?: string[];
};

const titleTemplate = `%s | ${theme.brand.name}`;

export function baseMetadata(): Metadata {
  return {
    metadataBase: new URL(theme.brand.siteUrl),
    title: {
      default: `${theme.brand.name} - Discreet Intimacy & Wellness`,
      template: titleTemplate
    },
    description:
      "Premium intimacy and wellness essentials. Discreet packaging, judgement-free shopping, and secure checkout.",
    openGraph: {
      type: "website",
      siteName: theme.brand.name,
      title: `${theme.brand.name} - Discreet Intimacy & Wellness`,
      description:
        "Premium intimacy and wellness essentials with privacy-first checkout and discreet shipping."
    },
    twitter: {
      card: "summary_large_image",
      title: `${theme.brand.name} - Discreet Intimacy & Wellness`,
      description:
        "Premium intimacy and wellness essentials with discreet packaging and secure checkout."
    },
    alternates: {
      canonical: "/"
    }
  };
}

export function buildMetadata(input: BuildMetadataInput): Metadata {
  const canonical = input.path ? `${theme.brand.siteUrl}${input.path}` : theme.brand.siteUrl;
  return {
    title: input.title,
    description: input.description,
    alternates: {
      canonical
    },
    openGraph: {
      title: input.title,
      description: input.description,
      url: canonical,
      images: input.images?.map((url) => ({ url }))
    },
    twitter: {
      title: input.title,
      description: input.description,
      images: input.images
    }
  };
}

export const botRegex =
  /googlebot|bingbot|yandex|duckduckbot|baiduspider|slurp|facebookexternalhit|twitterbot|linkedinbot|applebot|semrushbot|ahrefsbot/i;
