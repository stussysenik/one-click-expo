import {
  HIDDEN_PRODUCT_TAG,
  SHOPIFY_GRAPHQL_API_ENDPOINT,
  TAGS,
} from "lib/constants";
import { isShopifyError } from "lib/type-guards";
import { ensureStartsWith } from "lib/utils";
// SHOWCASE SEAM (OneClick Expo): offline product data for the showcase fork.
// Activates only with STATIC_CATALOG=1; default behavior is untouched upstream.
import staticCatalog from "../../../shared/catalog.json";
import {
  unstable_cacheLife as cacheLife,
  unstable_cacheTag as cacheTag,
  revalidateTag,
} from "next/cache";
import { cookies, headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import {
  addToCartMutation,
  createCartMutation,
  editCartItemsMutation,
  removeFromCartMutation,
} from "./mutations/cart";
import { getCartQuery } from "./queries/cart";
import {
  getCollectionProductsQuery,
  getCollectionQuery,
  getCollectionsQuery,
} from "./queries/collection";
import { getMenuQuery } from "./queries/menu";
import { getPageQuery, getPagesQuery } from "./queries/page";
import {
  getProductQuery,
  getProductRecommendationsQuery,
  getProductsQuery,
} from "./queries/product";
import {
  Cart,
  Collection,
  Connection,
  Image,
  Menu,
  Page,
  Product,
  ShopifyAddToCartOperation,
  ShopifyCart,
  ShopifyCartOperation,
  ShopifyCollection,
  ShopifyCollectionOperation,
  ShopifyCollectionProductsOperation,
  ShopifyCollectionsOperation,
  ShopifyCreateCartOperation,
  ShopifyMenuOperation,
  ShopifyPageOperation,
  ShopifyPagesOperation,
  ShopifyProduct,
  ShopifyProductOperation,
  ShopifyProductRecommendationsOperation,
  ShopifyProductsOperation,
  ShopifyRemoveFromCartOperation,
  ShopifyUpdateCartOperation,
} from "./types";

const domain = process.env.SHOPIFY_STORE_DOMAIN
  ? ensureStartsWith(process.env.SHOPIFY_STORE_DOMAIN, "https://")
  : "";
const endpoint = domain ? `${domain}${SHOPIFY_GRAPHQL_API_ENDPOINT}` : "";
const key = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN!;

type ExtractVariables<T> = T extends { variables: object }
  ? T["variables"]
  : never;

export async function shopifyFetch<T>({
  headers,
  query,
  variables,
}: {
  headers?: HeadersInit;
  query: string;
  variables?: ExtractVariables<T>;
}): Promise<{ status: number; body: T } | never> {
  try {
    if (!endpoint) {
      throw new Error("SHOPIFY_STORE_DOMAIN environment variable is not set");
    }

    const result = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": key,
        ...headers,
      },
      body: JSON.stringify({
        ...(query && { query }),
        ...(variables && { variables }),
      }),
    });

    const body = await result.json();

    if (body.errors) {
      throw body.errors[0];
    }

    return {
      status: result.status,
      body,
    };
  } catch (e) {
    if (isShopifyError(e)) {
      throw {
        cause: e.cause?.toString() || "unknown",
        status: e.status || 500,
        message: e.message,
        query,
      };
    }

    throw {
      error: e,
      query,
    };
  }
}

const removeEdgesAndNodes = <T>(array: Connection<T>): T[] => {
  return array.edges.map((edge) => edge?.node);
};

const reshapeCart = (cart: ShopifyCart): Cart => {
  if (!cart.cost?.totalTaxAmount) {
    cart.cost.totalTaxAmount = {
      amount: "0.0",
      currencyCode: cart.cost.totalAmount.currencyCode,
    };
  }

  return {
    ...cart,
    lines: removeEdgesAndNodes(cart.lines),
  };
};

const reshapeCollection = (
  collection: ShopifyCollection
): Collection | undefined => {
  if (!collection) {
    return undefined;
  }

  return {
    ...collection,
    path: `/search/${collection.handle}`,
  };
};

const reshapeCollections = (collections: ShopifyCollection[]) => {
  const reshapedCollections = [];

  for (const collection of collections) {
    if (collection) {
      const reshapedCollection = reshapeCollection(collection);

      if (reshapedCollection) {
        reshapedCollections.push(reshapedCollection);
      }
    }
  }

  return reshapedCollections;
};

const reshapeImages = (images: Connection<Image>, productTitle: string) => {
  const flattened = removeEdgesAndNodes(images);

  return flattened.map((image) => {
    const filename = image.url.match(/.*\/(.*)\..*/)?.[1];
    return {
      ...image,
      altText: image.altText || `${productTitle} - ${filename}`,
    };
  });
};

const reshapeProduct = (
  product: ShopifyProduct,
  filterHiddenProducts: boolean = true
) => {
  if (
    !product ||
    (filterHiddenProducts && product.tags.includes(HIDDEN_PRODUCT_TAG))
  ) {
    return undefined;
  }

  const { images, variants, ...rest } = product;

  return {
    ...rest,
    images: reshapeImages(images, product.title),
    variants: removeEdgesAndNodes(variants),
  };
};

const reshapeProducts = (products: ShopifyProduct[]) => {
  const reshapedProducts = [];

  for (const product of products) {
    if (product) {
      const reshapedProduct = reshapeProduct(product);

      if (reshapedProduct) {
        reshapedProducts.push(reshapedProduct);
      }
    }
  }

  return reshapedProducts;
};

/* ---- SHOWCASE SEAM (STATIC_CATALOG=1): offline cart, in-memory, demo-only ----
   Cart lives in process memory keyed by cartId cookie; server restart empties it.
   Not for production. Documented in NOTICE + spike. */
const staticCarts = new Map<string, Cart>();
const findStaticVariant = (merchandiseId: string) => {
  for (const product of staticCatalog.products) {
    const variant = product.variants.find((v: any) => v.id === merchandiseId);
    if (variant) return { product, variant };
  }
  return undefined;
};
const buildStaticCart = (id: string, lines: Array<ShopifyCart["lines"] extends never ? never : import("./types.js").CartItem>): Cart => {
  const sum = lines.reduce((acc, line) => acc + Number(line.cost.totalAmount.amount), 0);
  return {
    id,
    checkoutUrl: "https://example.com/static-checkout-demo",
    cost: {
      subtotalAmount: { amount: sum.toFixed(2), currencyCode: "USD" },
      totalAmount: { amount: sum.toFixed(2), currencyCode: "USD" },
      totalTaxAmount: { amount: "0.00", currencyCode: "USD" },
    },
    lines,
    totalQuantity: lines.reduce((acc, line) => acc + line.quantity, 0),
  } as Cart;
};
const staticLine = (merchandiseId: string, quantity: number, lineId: string) => {
  const hit = findStaticVariant(merchandiseId);
  if (!hit) return undefined;
  const { product, variant } = hit;
  return {
    id: lineId,
    quantity,
    cost: {
      totalAmount: {
        amount: (Number(variant.price.amount) * quantity).toFixed(2),
        currencyCode: variant.price.currencyCode,
      },
    },
    merchandise: {
      id: variant.id,
      title: variant.title,
      selectedOptions: variant.selectedOptions,
      product: {
        id: product.id,
        handle: product.handle,
        title: product.title,
        featuredImage: product.featuredImage,
      },
    },
  };
};
const staticCartId = () => `static-cart-${Math.random().toString(36).slice(2, 10)}`;

export async function createCart(): Promise<Cart> {
  if (process.env.STATIC_CATALOG === "1") {
    const id = staticCartId();
    const cart = buildStaticCart(id, []);
    staticCarts.set(id, cart);
    return cart;
  }

  const res = await shopifyFetch<ShopifyCreateCartOperation>({
    query: createCartMutation,
  });

  return reshapeCart(res.body.data.cartCreate.cart);
}

export async function addToCart(
  lines: { merchandiseId: string; quantity: number }[]
): Promise<Cart> {
  if (process.env.STATIC_CATALOG === "1") {
    const cookieStore = await cookies();
    let cartId = cookieStore.get("cartId")?.value;
    if (!cartId || !staticCarts.has(cartId)) {
      cartId = staticCartId();
      staticCarts.set(cartId, buildStaticCart(cartId, []));
      cookieStore.set("cartId", cartId);
    }
    const cart = staticCarts.get(cartId)!;
    const merged = [...cart.lines];
    for (const line of lines) {
      const lineId = `static-line-${line.merchandiseId}`;
      const existing = merged.find((l) => l.merchandise.id === line.merchandiseId);
      if (existing) {
        existing.quantity += line.quantity;
        existing.cost.totalAmount.amount = (
          Number(existing.cost.totalAmount.amount) +
          Number(staticLine(line.merchandiseId, line.quantity, lineId)!.cost.totalAmount.amount)
        ).toFixed(2);
      } else {
        const built = staticLine(line.merchandiseId, line.quantity, lineId);
        if (built) merged.push(built as any);
      }
    }
    const rebuilt = buildStaticCart(cartId, merged as any);
    staticCarts.set(cartId, rebuilt);
    return rebuilt;
  }

  const cartId = (await cookies()).get("cartId")?.value!;
  const res = await shopifyFetch<ShopifyAddToCartOperation>({
    query: addToCartMutation,
    variables: {
      cartId,
      lines,
    },
  });
  return reshapeCart(res.body.data.cartLinesAdd.cart);
}

export async function removeFromCart(lineIds: string[]): Promise<Cart> {
  if (process.env.STATIC_CATALOG === "1") {
    const cartId = (await cookies()).get("cartId")?.value!;
    const cart = staticCarts.get(cartId) ?? buildStaticCart(cartId, []);
    const kept = cart.lines.filter((line) => !lineIds.includes(line.id ?? ""));
    const rebuilt = buildStaticCart(cartId, kept as any);
    staticCarts.set(cartId, rebuilt);
    return rebuilt;
  }

  const cartId = (await cookies()).get("cartId")?.value!;
  const res = await shopifyFetch<ShopifyRemoveFromCartOperation>({
    query: removeFromCartMutation,
    variables: {
      cartId,
      lineIds,
    },
  });

  return reshapeCart(res.body.data.cartLinesRemove.cart);
}

export async function updateCart(
  lines: { id: string; merchandiseId: string; quantity: number }[]
): Promise<Cart> {
  if (process.env.STATIC_CATALOG === "1") {
    const cartId = (await cookies()).get("cartId")?.value!;
    const cart = staticCarts.get(cartId) ?? buildStaticCart(cartId, []);
    const kept = cart.lines.filter((line) => !lines.some((l) => l.id === line.id));
    const rebuiltLines = [...kept];
    for (const line of lines) {
      if (line.quantity > 0) {
        const built = staticLine(line.merchandiseId, line.quantity, line.id);
        if (built) rebuiltLines.push(built as any);
      }
    }
    const rebuilt = buildStaticCart(cartId, rebuiltLines as any);
    staticCarts.set(cartId, rebuilt);
    return rebuilt;
  }

  const cartId = (await cookies()).get("cartId")?.value!;
  const res = await shopifyFetch<ShopifyUpdateCartOperation>({
    query: editCartItemsMutation,
    variables: {
      cartId,
      lines,
    },
  });

  return reshapeCart(res.body.data.cartLinesUpdate.cart);
}

export async function getCart(): Promise<Cart | undefined> {
  "use cache: private";
  cacheTag(TAGS.cart);
  cacheLife("seconds");

  const cartId = (await cookies()).get("cartId")?.value;

  if (process.env.STATIC_CATALOG === "1") {
    if (!cartId) return undefined;
    return staticCarts.get(cartId);
  }

  if (!cartId) {
    return undefined;
  }

  const res = await shopifyFetch<ShopifyCartOperation>({
    query: getCartQuery,
    variables: { cartId },
  });

  // Old carts becomes `null` when you checkout.
  if (!res.body.data.cart) {
    return undefined;
  }

  return reshapeCart(res.body.data.cart);
}

export async function getCollection(
  handle: string
): Promise<Collection | undefined> {
  "use cache";
  cacheTag(TAGS.collections);
  cacheLife("days");

  if (process.env.STATIC_CATALOG === "1") {
    return {
      handle,
      title: "Catalog",
      description: "Offline showcase catalog (curated demo data)",
      seo: { title: "Catalog", description: "Offline showcase catalog" },
      updatedAt: new Date().toISOString(),
      path: `/search/${handle}`,
    } as Collection;
  }

  const res = await shopifyFetch<ShopifyCollectionOperation>({
    query: getCollectionQuery,
    variables: {
      handle,
    },
  });

  return reshapeCollection(res.body.data.collection);
}

export async function getCollectionProducts({
  collection,
  reverse,
  sortKey,
}: {
  collection: string;
  reverse?: boolean;
  sortKey?: string;
}): Promise<Product[]> {
  "use cache";
  cacheTag(TAGS.collections, TAGS.products);
  cacheLife("days");

  if (process.env.STATIC_CATALOG === "1") {
    const all = staticCatalog.products.map((p) => ({ ...p, seo: { title: p.title, description: p.description } }));
    const key = sortKey ?? "CREATED_AT";
    const sorted = [...all].sort((a, b) => {
      if (key === "TITLE") return a.title.localeCompare(b.title);
      if (key === "PRICE") return Number(a.priceRange.minVariantPrice.amount) - Number(b.priceRange.minVariantPrice.amount);
      return (a.updatedAt ?? "").localeCompare(b.updatedAt ?? "");
    });
    return reverse ? sorted.reverse() : sorted;
  }

  if (!endpoint) {
    console.log(
      `Skipping getCollectionProducts for '${collection}' - Shopify not configured`
    );
    return [];
  }

  const res = await shopifyFetch<ShopifyCollectionProductsOperation>({
    query: getCollectionProductsQuery,
    variables: {
      handle: collection,
      reverse,
      sortKey: sortKey === "CREATED_AT" ? "CREATED" : sortKey,
    },
  });

  if (!res.body.data.collection) {
    console.log(`No collection found for \`${collection}\``);
    return [];
  }

  return reshapeProducts(
    removeEdgesAndNodes(res.body.data.collection.products)
  );
}

export async function getCollections(): Promise<Collection[]> {
  "use cache";
  cacheTag(TAGS.collections);
  cacheLife("days");

  if (!endpoint) {
    console.log("Skipping getCollections - Shopify not configured");
    return [
      {
        handle: "",
        title: "All",
        description: "All products",
        seo: {
          title: "All",
          description: "All products",
        },
        path: "/search",
        updatedAt: new Date().toISOString(),
      },
    ];
  }

  const res = await shopifyFetch<ShopifyCollectionsOperation>({
    query: getCollectionsQuery,
  });
  const shopifyCollections = removeEdgesAndNodes(res.body?.data?.collections);
  const collections = [
    {
      handle: "",
      title: "All",
      description: "All products",
      seo: {
        title: "All",
        description: "All products",
      },
      path: "/search",
      updatedAt: new Date().toISOString(),
    },
    // Filter out the `hidden` collections.
    // Collections that start with `hidden-*` need to be hidden on the search page.
    ...reshapeCollections(shopifyCollections).filter(
      (collection) => !collection.handle.startsWith("hidden")
    ),
  ];

  return collections;
}

export async function getMenu(handle: string): Promise<Menu[]> {
  "use cache";
  cacheTag(TAGS.collections);
  cacheLife("days");

  if (!endpoint) {
    console.log(`Skipping getMenu for '${handle}' - Shopify not configured`);
    return [];
  }

  const res = await shopifyFetch<ShopifyMenuOperation>({
    query: getMenuQuery,
    variables: {
      handle,
    },
  });

  return (
    res.body?.data?.menu?.items.map((item: { title: string; url: string }) => ({
      title: item.title,
      path: item.url
        .replace(domain, "")
        .replace("/collections", "/search")
        .replace("/pages", ""),
    })) || []
  );
}

export async function getPage(handle: string): Promise<Page> {
  const res = await shopifyFetch<ShopifyPageOperation>({
    query: getPageQuery,
    variables: { handle },
  });

  return res.body.data.pageByHandle;
}

export async function getPages(): Promise<Page[]> {
  const res = await shopifyFetch<ShopifyPagesOperation>({
    query: getPagesQuery,
  });

  return removeEdgesAndNodes(res.body.data.pages);
}

export async function getProduct(handle: string): Promise<Product | undefined> {
  "use cache";
  cacheTag(TAGS.products);
  cacheLife("days");

if (process.env.STATIC_CATALOG === "1") {
    const p = staticCatalog.products.find((p) => p.handle === handle);
    return p ? ({ ...p, seo: { title: p.title, description: p.description } } as Product) : undefined;
  }

  if (!endpoint) {
    console.log(`Skipping getProduct for '${handle}' - Shopify not configured`);
    return undefined;
  }

  const res = await shopifyFetch<ShopifyProductOperation>({
    query: getProductQuery,
    variables: {
      handle,
    },
  });

  return reshapeProduct(res.body.data.product, false);
}

export async function getProductRecommendations(
  productId: string
): Promise<Product[]> {
  "use cache";
  cacheTag(TAGS.products);
  cacheLife("days");

  if (process.env.STATIC_CATALOG === "1") {
    return staticCatalog.products
      .filter((p) => p.id !== productId && p.availableForSale)
      .slice(0, 2)
      .map((p) => ({ ...p, seo: { title: p.title, description: p.description } }) as Product);
  }

  const res = await shopifyFetch<ShopifyProductRecommendationsOperation>({
    query: getProductRecommendationsQuery,
    variables: {
      productId,
    },
  });

  return reshapeProducts(res.body.data.productRecommendations);
}

export async function getProducts({
  query,
  reverse,
  sortKey,
}: {
  query?: string;
  reverse?: boolean;
  sortKey?: string;
}): Promise<Product[]> {
  "use cache";
  cacheTag(TAGS.products);
  cacheLife("days");

  if (process.env.STATIC_CATALOG === "1") {
    let items = staticCatalog.products.map(
      (p) => ({ ...p, seo: { title: p.title, description: p.description } }) as Product
    );
    if (query) {
      const needle = String(query).toLowerCase();
      items = items.filter((p) =>
        [p.title, p.description, p.handle, ...(p.tags ?? [])].join(" ").toLowerCase().includes(needle)
      );
    }
    if (sortKey === "PRICE") {
      items = [...items].sort(
        (a, b) =>
          Number(a.priceRange.minVariantPrice.amount) - Number(b.priceRange.minVariantPrice.amount)
      );
    } else if (sortKey === "TITLE") {
      items = [...items].sort((a, b) => a.title.localeCompare(b.title));
    }
    return reverse ? items.reverse() : items;
  }

  const res = await shopifyFetch<ShopifyProductsOperation>({
    query: getProductsQuery,
    variables: {
      query,
      reverse,
      sortKey,
    },
  });

  return reshapeProducts(removeEdgesAndNodes(res.body.data.products));
}

// This is called from `app/api/revalidate.ts` so providers can control revalidation logic.
export async function revalidate(req: NextRequest): Promise<NextResponse> {
  // We always need to respond with a 200 status code to Shopify,
  // otherwise it will continue to retry the request.
  const collectionWebhooks = [
    "collections/create",
    "collections/delete",
    "collections/update",
  ];
  const productWebhooks = [
    "products/create",
    "products/delete",
    "products/update",
  ];
  const topic = (await headers()).get("x-shopify-topic") || "unknown";
  const secret = req.nextUrl.searchParams.get("secret");
  const isCollectionUpdate = collectionWebhooks.includes(topic);
  const isProductUpdate = productWebhooks.includes(topic);

  if (!secret || secret !== process.env.SHOPIFY_REVALIDATION_SECRET) {
    console.error("Invalid revalidation secret.");
    return NextResponse.json({ status: 401 });
  }

  if (!isCollectionUpdate && !isProductUpdate) {
    // We don't need to revalidate anything for any other topics.
    return NextResponse.json({ status: 200 });
  }

  if (isCollectionUpdate) {
    revalidateTag(TAGS.collections, "seconds");
  }

  if (isProductUpdate) {
    revalidateTag(TAGS.products, "seconds");
  }

  return NextResponse.json({ status: 200, revalidated: true, now: Date.now() });
}
