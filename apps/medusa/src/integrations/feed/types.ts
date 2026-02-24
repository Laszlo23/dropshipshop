export type NormalizedVariant = {
  sku: string;
  title: string;
  price: number;
  currencyCode: string;
  stock: number;
  discontinued?: boolean;
};

export type NormalizedProduct = {
  handle: string;
  title: string;
  description?: string;
  category?: string;
  images: string[];
  variants: NormalizedVariant[];
};

export type StockPriceUpdate = {
  sku: string;
  stock: number;
  price: number;
  currencyCode: string;
};

export type FeedMapping = Record<string, string[]>;

export type FeedImportResult = {
  created: number;
  updated: number;
  failed: number;
  errors: string[];
};
