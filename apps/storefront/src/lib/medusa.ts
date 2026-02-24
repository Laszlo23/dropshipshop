const MEDUSA_BACKEND_URL =
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL ?? "http://localhost:9000";
const MEDUSA_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY;
const MOCK_STOREFRONT = process.env.NEXT_PUBLIC_MOCK_STOREFRONT === "true";
let cachedRegionId: string | null = null;

const MOCK_CATEGORIES: ProductCategory[] = [
  { id: "cat_vibrators", name: "Vibrators", handle: "vibrators" },
  { id: "cat_lingerie", name: "Lingerie", handle: "lingerie" },
  { id: "cat_wellness", name: "Wellness", handle: "wellness" }
];

const MOCK_PRODUCTS: Product[] = [
  {
    id: "prod_velvet_bloom",
    title: "Velvet Bloom Mini",
    handle: "velvet-bloom-mini",
    description: "Beginner-friendly, whisper-quiet mini vibe.",
    thumbnail: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab",
    images: [
      { url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab" },
      { url: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b" }
    ],
    variants: [
      {
        id: "mock_var_rose",
        title: "Rose",
        prices: [{ amount: 3999, currency_code: "usd" }]
      },
      {
        id: "mock_var_obsidian",
        title: "Obsidian",
        prices: [{ amount: 4299, currency_code: "usd" }]
      }
    ]
  }
];

type Image = { url: string };

export type Product = {
  id: string;
  title: string;
  handle: string;
  description?: string;
  thumbnail?: string;
  images?: Image[];
  variants?: Array<{
    id: string;
    title: string;
    prices?: Array<{ amount: number; currency_code: string }>;
  }>;
  metadata?: Record<string, unknown>;
  categories?: Array<{ id: string; handle?: string; name?: string }>;
};

export type ProductCategory = {
  id: string;
  name: string;
  handle: string;
  description?: string;
};

export type CartItem = {
  id: string;
  title: string;
  quantity: number;
  unit_price: number;
  variant_id: string;
  thumbnail?: string;
};

export type Cart = {
  id: string;
  email?: string;
  currency_code: string;
  items: CartItem[];
  total: number;
};

type Region = { id: string; currency_code?: string };

async function storeFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set("Content-Type", "application/json");
  if (MEDUSA_PUBLISHABLE_KEY) {
    headers.set("x-publishable-api-key", MEDUSA_PUBLISHABLE_KEY);
  }

  const response = await fetch(`${MEDUSA_BACKEND_URL}${path}`, {
    ...init,
    headers,
    cache: "no-store"
  });

  if (!response.ok) {
    const payload = await response.text();
    throw new Error(`Medusa error ${response.status}: ${payload}`);
  }

  return (await response.json()) as T;
}

export async function listProducts(): Promise<Product[]> {
  if (MOCK_STOREFRONT) {
    return MOCK_PRODUCTS;
  }
  const data = await storeFetch<{ products: Product[] }>("/store/products");
  return data.products ?? [];
}

export async function listProductsByCategory(categoryId: string): Promise<Product[]> {
  if (MOCK_STOREFRONT) {
    return MOCK_PRODUCTS;
  }

  const byCategory = await storeFetch<{ products: Product[] }>(
    `/store/products?category_id[]=${encodeURIComponent(categoryId)}`
  );
  if (byCategory.products?.length) {
    return byCategory.products;
  }

  // Fallback for backends that ignore category filter query.
  const all = await listProducts();
  return all.filter((product) => product.categories?.some((category) => category.id === categoryId));
}

export async function getProductByHandle(handle: string): Promise<Product | null> {
  if (MOCK_STOREFRONT) {
    return MOCK_PRODUCTS.find((product) => product.handle === handle) ?? null;
  }
  const data = await storeFetch<{ products: Product[] }>(
    `/store/products?handle=${encodeURIComponent(handle)}`
  );
  return data.products?.[0] ?? null;
}

export async function listCategories(): Promise<ProductCategory[]> {
  if (MOCK_STOREFRONT) {
    return MOCK_CATEGORIES;
  }
  const data = await storeFetch<{ product_categories: ProductCategory[] }>(
    "/store/product-categories"
  );
  return data.product_categories ?? [];
}

export async function getCategoryByHandle(
  handle: string
): Promise<ProductCategory | null> {
  const categories = await listCategories();
  return categories.find((category) => category.handle === handle) ?? null;
}

export async function getCart(cartId: string): Promise<Cart | null> {
  const data = await storeFetch<{ cart: Cart }>(`/store/carts/${cartId}`);
  return data.cart ?? null;
}

export async function listRegions(): Promise<Region[]> {
  const data = await storeFetch<{ regions: Region[] }>("/store/regions");
  return data.regions ?? [];
}

export async function resolveDefaultRegionId(): Promise<string> {
  if (cachedRegionId) {
    return cachedRegionId;
  }
  const regions = await listRegions();
  const picked = regions.find((entry) => entry.currency_code?.toLowerCase() === "usd") ?? regions[0];
  if (!picked?.id) {
    throw new Error(
      "No store region is available. Configure a Medusa region and default sales channel."
    );
  }
  cachedRegionId = picked.id;
  return picked.id;
}

export async function createCart(region_id?: string): Promise<Cart> {
  const resolvedRegionId = region_id ?? (await resolveDefaultRegionId());
  const data = await storeFetch<{ cart: Cart }>("/store/carts", {
    method: "POST",
    body: JSON.stringify({ region_id: resolvedRegionId })
  });
  return data.cart;
}

export async function addLineItem(
  cartId: string,
  variantId: string,
  quantity: number
): Promise<Cart> {
  const data = await storeFetch<{ cart: Cart }>(`/store/carts/${cartId}/line-items`, {
    method: "POST",
    body: JSON.stringify({ variant_id: variantId, quantity })
  });
  return data.cart;
}

export async function updateLineItem(
  cartId: string,
  lineId: string,
  quantity: number
): Promise<Cart> {
  const data = await storeFetch<{ cart: Cart }>(
    `/store/carts/${cartId}/line-items/${lineId}`,
    {
      method: "POST",
      body: JSON.stringify({ quantity })
    }
  );
  return data.cart;
}

export async function deleteLineItem(cartId: string, lineId: string): Promise<Cart> {
  const data = await storeFetch<{ cart: Cart }>(
    `/store/carts/${cartId}/line-items/${lineId}`,
    {
      method: "DELETE"
    }
  );
  return data.cart;
}

export async function createCheckoutSession(
  cartId: string
): Promise<{ url: string; id: string }> {
  return storeFetch<{ url: string; id: string }>("/store/checkout-session", {
    method: "POST",
    body: JSON.stringify({ cart_id: cartId })
  });
}

export async function getCheckoutSessionStatus(sessionId: string): Promise<{
  id: string;
  paid: boolean;
  status: string;
  cart_id: string | null;
}> {
  return storeFetch(`/store/checkout-session?session_id=${encodeURIComponent(sessionId)}`);
}

export function isMockMode() {
  return MOCK_STOREFRONT;
}

export function isLikelyMockVariantId(variantId?: string) {
  return !variantId || variantId.startsWith("mock_");
}

export function formatCurrency(amount: number, currencyCode = "usd"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currencyCode.toUpperCase()
  }).format(amount / 100);
}

export { MEDUSA_BACKEND_URL };
