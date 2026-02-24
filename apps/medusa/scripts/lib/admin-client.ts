const backendUrl = process.env.BACKEND_URL ?? "http://localhost:9000";
const apiKey = process.env.MEDUSA_ADMIN_API_KEY ?? "";

async function adminFetch<T>(path: string, init?: RequestInit): Promise<T> {
  if (!apiKey) {
    throw new Error("MEDUSA_ADMIN_API_KEY is required for admin scripts.");
  }

  const response = await fetch(`${backendUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "x-medusa-access-token": apiKey,
      ...(init?.headers ?? {})
    }
  });

  if (!response.ok) {
    const payload = await response.text();
    throw new Error(`Admin API ${response.status}: ${payload}`);
  }

  return (await response.json()) as T;
}

export async function listProductsByHandle(handle: string): Promise<any[]> {
  const data = await adminFetch<{ products: any[] }>(
    `/admin/products?handle=${encodeURIComponent(handle)}`
  );
  return data.products ?? [];
}

export async function createProduct(payload: Record<string, unknown>): Promise<any> {
  const data = await adminFetch<{ product: any }>("/admin/products", {
    method: "POST",
    body: JSON.stringify(payload)
  });
  return data.product;
}

export async function updateProduct(
  productId: string,
  payload: Record<string, unknown>
): Promise<any> {
  const data = await adminFetch<{ product: any }>(`/admin/products/${productId}`, {
    method: "POST",
    body: JSON.stringify(payload)
  });
  return data.product;
}

export async function listCategories(): Promise<any[]> {
  const data = await adminFetch<{ product_categories: any[] }>("/admin/product-categories");
  return data.product_categories ?? [];
}

export async function createCategory(payload: Record<string, unknown>): Promise<any> {
  const data = await adminFetch<{ product_category: any }>("/admin/product-categories", {
    method: "POST",
    body: JSON.stringify(payload)
  });
  return data.product_category;
}

export async function listRegions(): Promise<any[]> {
  const data = await adminFetch<{ regions: any[] }>("/admin/regions");
  return data.regions ?? [];
}

export async function createRegion(payload: Record<string, unknown>): Promise<any> {
  const data = await adminFetch<{ region: any }>("/admin/regions", {
    method: "POST",
    body: JSON.stringify(payload)
  });
  return data.region;
}

export async function listVariantsBySku(sku: string): Promise<any[]> {
  const data = await adminFetch<{ variants: any[] }>(
    `/admin/product-variants?sku=${encodeURIComponent(sku)}`
  );
  return data.variants ?? [];
}

export async function updateVariant(variantId: string, payload: Record<string, unknown>) {
  return adminFetch(`/admin/product-variants/${variantId}`, {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function listSalesChannels(): Promise<any[]> {
  const data = await adminFetch<{ sales_channels: any[] }>("/admin/sales-channels");
  return data.sales_channels ?? [];
}

export async function retrieveStore(): Promise<any> {
  const data = await adminFetch<{ store: any }>("/admin/store");
  return data.store;
}

export async function updateStore(payload: Record<string, unknown>): Promise<any> {
  const data = await adminFetch<{ store: any }>("/admin/store", {
    method: "POST",
    body: JSON.stringify(payload)
  });
  return data.store;
}

export async function listPublishableApiKeys(): Promise<any[]> {
  const data = await adminFetch<{ publishable_api_keys: any[] }>("/admin/publishable-api-keys");
  return data.publishable_api_keys ?? [];
}

export async function createPublishableApiKey(title: string): Promise<any> {
  const data = await adminFetch<{ publishable_api_key: any }>("/admin/publishable-api-keys", {
    method: "POST",
    body: JSON.stringify({ title })
  });
  return data.publishable_api_key;
}
