import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "ghost";

/**
 * Button — the shared primitive the planner strangles first (priority queue).
 * Web: Uno utility classes. Native: generated Pressable with the same tokens.
 */
export default function Button({
  variant = "primary",
  children,
  ...rest
}: { variant?: Variant; children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  const base =
    "inline-flex items-center justify-center rounded-md px-6 py-3 font-semibold text-base transition-colors duration-200 ease-standard cursor-pointer border-0";
  const tone =
    variant === "primary"
      ? "bg-brand-500 text-white hover:bg-brand-600 active:bg-brand-700"
      : "bg-transparent text-brand-600 hover:bg-surface-alt";
  return (
    <button className={`${base} ${tone}`} {...rest}>
      {children}
    </button>
  );
}
