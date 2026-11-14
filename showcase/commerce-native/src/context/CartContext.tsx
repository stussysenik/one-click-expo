/**
 * Cart context — in-memory, offline. Faithful port of the fork's `cartReducer`
 * (components/cart/cart-context.tsx): same actions, same totals math.
 *
 * Deliberate deltas from upstream (recorded in docs/audit-summary.md):
 * - No server actions / cookies / Shopify cart API — quantities live in reducer state.
 * - No `useOptimistic` — there is no network to be optimistic about.
 * - Checkout handoff is the /checkout stub, not an external Shopify URL.
 * - Nothing persists across app restarts (offline demo; upstream persisted via cart cookie).
 */
import type React from "react";
import { createContext, useContext, useMemo, useReducer } from "react";
import type { CatalogProduct } from "../lib/catalog";

export type CartLine = {
  merchandiseId: string;
  productHandle: string;
  title: string;
  variantTitle: string;
  quantity: number;
  /** Line total, pre-formatted math on strings like upstream. */
  totalAmount: string;
  unitPrice: MoneyAmount;
  imageUrl: string;
  imageAlt: string;
};

type MoneyAmount = { amount: string; currencyCode: string };

export type CartState = {
  lines: CartLine[];
  totalQuantity: number;
  subtotalAmount: string;
  currencyCode: string;
};

type CartAction =
  | { type: "ADD_ITEM"; payload: { product: CatalogProduct; variantId: string } }
  | { type: "UPDATE_ITEM"; payload: { merchandiseId: string; update: "plus" | "minus" | "delete" } }
  | { type: "CLEAR" };

const EMPTY: CartState = { lines: [], totalQuantity: 0, subtotalAmount: "0", currencyCode: "USD" };

function totals(lines: CartLine[]): Pick<CartState, "totalQuantity" | "subtotalAmount" | "currencyCode"> {
  const totalQuantity = lines.reduce((sum, l) => sum + l.quantity, 0);
  const subtotal = lines.reduce((sum, l) => sum + Number(l.totalAmount), 0);
  const currencyCode = lines[0]?.unitPrice.currencyCode ?? "USD";
  return { totalQuantity, subtotalAmount: subtotal.toFixed(2), currencyCode };
}

function addOrBump(state: CartState, product: CatalogProduct, variantId: string): CartState {
  const variant = product.variants.find((v) => v.id === variantId);
  if (!variant) return state;
  const existing = state.lines.find((l) => l.merchandiseId === variant.id);
  const quantity = existing ? existing.quantity + 1 : 1;
  const unit = Number(variant.price.amount);
  const totalAmount = (unit * quantity).toFixed(2);
  const line: CartLine = {
    merchandiseId: variant.id,
    productHandle: product.handle,
    title: product.title,
    variantTitle: variant.title,
    quantity,
    totalAmount,
    unitPrice: variant.price,
    imageUrl: product.featuredImage.url,
    imageAlt: product.featuredImage.altText ?? product.title,
  };
  const lines = existing
    ? state.lines.map((l) => (l.merchandiseId === variant.id ? line : l))
    : [...state.lines, line];
  return { lines, ...totals(lines) };
}

function updateLine(state: CartState, merchandiseId: string, update: "plus" | "minus" | "delete"): CartState {
  const lines = state.lines
    .map((line) => {
      if (line.merchandiseId !== merchandiseId) return line;
      if (update === "delete") return null;
      const quantity = update === "plus" ? line.quantity + 1 : line.quantity - 1;
      if (quantity <= 0) return null;
      return { ...line, quantity, totalAmount: (Number(line.unitPrice.amount) * quantity).toFixed(2) };
    })
    .filter((l): l is CartLine => l !== null);
  return { lines, ...totals(lines) };
}

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD_ITEM":
      return addOrBump(state, action.payload.product, action.payload.variantId);
    case "UPDATE_ITEM":
      return updateLine(state, action.payload.merchandiseId, action.payload.update);
    case "CLEAR":
      return EMPTY;
    default:
      return state;
  }
}

type CartContextValue = {
  cart: CartState;
  addItem: (product: CatalogProduct, variantId: string) => void;
  updateItem: (merchandiseId: string, update: "plus" | "minus" | "delete") => void;
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [cart, dispatch] = useReducer(cartReducer, EMPTY);
  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      addItem: (product, variantId) => dispatch({ type: "ADD_ITEM", payload: { product, variantId } }),
      updateItem: (merchandiseId, update) => dispatch({ type: "UPDATE_ITEM", payload: { merchandiseId, update } }),
    }),
    [cart],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
