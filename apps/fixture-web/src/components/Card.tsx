import type { ReactNode } from "react";

/** Card — the second shared primitive (dashboards are card-grids). */
export default function Card({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="rounded-lg bg-surface-base shadow-md p-6 flex flex-col gap-3">
      {title ? <h3 className="text-lg font-semibold text-ink-900 m-0">{title}</h3> : null}
      {children}
    </section>
  );
}
