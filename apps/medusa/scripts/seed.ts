import "dotenv/config";
import {
  createPublishableApiKey,
  createCategory,
  createProduct,
  createRegion,
  listPublishableApiKeys,
  listSalesChannels,
  listCategories,
  listProductsByHandle,
  listRegions,
  retrieveStore,
  updateStore
} from "./lib/admin-client";

async function ensureRegion() {
  const regions = await listRegions();
  const existing = regions.find((region) => region.name === "Global Dev");
  if (existing) {
    return existing;
  }
  return createRegion({
    name: "Global Dev",
    currency_code: "usd",
    countries: ["us", "ca", "gb", "de"]
  });
}

async function ensureCategory(name: string, handle: string) {
  const categories = await listCategories();
  const existing = categories.find((category) => category.handle === handle);
  if (existing) {
    return existing;
  }
  return createCategory({ name, handle, is_active: true });
}

async function ensureProduct(categoryId: string) {
  const handle = "velvet-vibe-starter";
  const existing = await listProductsByHandle(handle);
  if (existing.length) {
    return existing[0];
  }
  return createProduct({
    title: "Velvet Vibe Starter",
    handle,
    description: "Body-safe beginner-friendly vibe with whisper-quiet motor.",
    status: "published",
    images: [
      { url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab" },
      { url: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b" }
    ],
    category_ids: [categoryId],
    options: [{ title: "Color" }],
    variants: [
      {
        title: "Rose",
        sku: "VELVET-ROSE-01",
        options: [{ value: "Rose" }],
        prices: [{ amount: 3999, currency_code: "usd" }],
        inventory_quantity: 25
      },
      {
        title: "Obsidian",
        sku: "VELVET-OBS-01",
        options: [{ value: "Obsidian" }],
        prices: [{ amount: 4299, currency_code: "usd" }],
        inventory_quantity: 15
      }
    ]
  });
}

async function ensureStoreDefaults(regionId: string) {
  const [store, channels] = await Promise.all([retrieveStore(), listSalesChannels()]);
  const defaultSalesChannel = channels[0];
  if (!defaultSalesChannel?.id) {
    console.warn("No sales channel found. Cart creation can fail until one is configured.");
    return;
  }

  const needsUpdate =
    !store.default_region_id ||
    !store.default_sales_channel_id ||
    store.default_region_id !== regionId ||
    store.default_sales_channel_id !== defaultSalesChannel.id;

  if (!needsUpdate) {
    return;
  }

  await updateStore({
    default_region_id: regionId,
    default_sales_channel_id: defaultSalesChannel.id
  });
}

async function ensurePublishableKey() {
  const keys = await listPublishableApiKeys();
  const existing = keys.find((entry) => entry.title === "VelvetBox Storefront");
  if (existing) {
    console.log(`Publishable key ready: ${existing.id}`);
    return existing;
  }
  const created = await createPublishableApiKey("VelvetBox Storefront");
  console.log(`Publishable key created: ${created.id}`);
  return created;
}

async function main() {
  const region = await ensureRegion();
  const vibes = await ensureCategory("Vibrators", "vibrators");
  await ensureCategory("Lingerie", "lingerie");
  await ensureCategory("Wellness", "wellness");
  await ensureProduct(vibes.id);
  await ensureStoreDefaults(region.id);
  const publishableKey = await ensurePublishableKey();
  console.log(
    "Set this in storefront env as NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY:",
    publishableKey.id
  );
  console.log("Seed complete");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
