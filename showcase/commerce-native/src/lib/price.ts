/** Currency formatting for the showcase storefront. Hermes has full Intl; fall back to a stable $ shape. */
export function formatPrice(amount: string | number, currencyCode = "USD"): string {
  const value = typeof amount === "string" ? Number.parseFloat(amount) : amount;
  if (Number.isNaN(value)) return String(amount);
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currencyCode,
      currencyDisplay: "narrowSymbol",
    }).format(value);
  } catch {
    return `$${value.toFixed(2)}`;
  }
}
