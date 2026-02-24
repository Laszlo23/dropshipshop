type BreadcrumbItem = { name: string; item: string };

export function organizationSchema(siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "VelvetBox",
    url: siteUrl,
    contactPoint: {
      "@type": "ContactPoint",
      email: "support@velvetbox.co",
      contactType: "customer support"
    }
  };
}

export function websiteSchema(siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "VelvetBox",
    url: siteUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteUrl}/?q={search_term_string}`,
      "query-input": "required name=search_term_string"
    }
  };
}

export function breadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      item: entry.item
    }))
  };
}

export function productSchema(input: {
  name: string;
  description?: string;
  images: string[];
  sku?: string;
  price?: number;
  currencyCode?: string;
  url: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: input.name,
    description: input.description,
    image: input.images,
    sku: input.sku ?? "N/A",
    brand: {
      "@type": "Brand",
      name: "VelvetBox"
    },
    offers: {
      "@type": "Offer",
      priceCurrency: (input.currencyCode ?? "USD").toUpperCase(),
      price: input.price ? input.price.toFixed(2) : "0.00",
      availability: "https://schema.org/InStock",
      url: input.url
    }
  };
}

export function blogPostingSchema(input: {
  headline: string;
  description: string;
  url: string;
  datePublished: string;
  dateModified?: string;
  inLanguage: "de" | "en";
  keywords?: string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: input.headline,
    description: input.description,
    mainEntityOfPage: input.url,
    datePublished: input.datePublished,
    dateModified: input.dateModified ?? input.datePublished,
    inLanguage: input.inLanguage,
    keywords: input.keywords ?? [],
    publisher: {
      "@type": "Organization",
      name: "VelvetBox"
    }
  };
}
