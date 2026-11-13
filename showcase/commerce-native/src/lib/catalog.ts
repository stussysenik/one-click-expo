/**
 * Static catalog seam — the same snapshot the fork reads under STATIC_CATALOG=1.
 * Authored to the upstream `Product` shape (see showcase/shared/catalog.json header).
 * Plain data only: no fetch, no fallback. The demo runs fully offline.
 */
import rawCatalog from "../../../shared/catalog.json";

export type Money = { amount: string; currencyCode: string };

export type CatalogProduct = {
  id: string;
  handle: string;
  availableForSale: boolean;
  title: string;
  description: string;
  priceRange: { minVariantPrice: Money; maxVariantPrice: Money };
  featuredImage: { url: string; altText?: string | null; width: number; height: number };
  images: Array<{ url: string; altText?: string | null; width: number; height: number }>;
  options: Array<{ id: string; name: string; values: string[] }>;
  variants: Array<{
    id: string;
    title: string;
    availableForSale: boolean;
    selectedOptions: Array<{ name: string; value: string }>;
    price: Money;
  }>;
  tags: string[];
  updatedAt?: string;
};

const products = rawCatalog.products as unknown as CatalogProduct[];

export const CATALOG: readonly CatalogProduct[] = products;
export const CURRENCY: string = rawCatalog.currency;

export function findProduct(handle: string | undefined): CatalogProduct | undefined {
  if (!handle) return undefined;
  return products.find((p) => p.handle === handle);
}

/** Featured row for the home grid. The fork reads a hidden collection; the static seam sorts by updatedAt. */
export function featuredProducts(count: number): CatalogProduct[] {
  return [...products]
    .sort((a, b) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? ""))
    .slice(0, count);
}

/** Related products: same availability, different id. Mirrors the fork's recommendation seam. */
export function relatedProducts(productId: string, count: number): CatalogProduct[] {
  return products.filter((p) => p.id !== productId && p.availableForSale).slice(0, count);
}

/** Strip the fork's descriptionHtml to plain text for the native prose block. */
export function plainDescription(description: string): string {
  return description.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}
