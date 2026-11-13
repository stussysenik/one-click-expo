import Card from "../components/Card";
import Button from "../components/Button";

const TIERS = [
  { name: "Fidelity Audit", price: "$500", blurb: "Screen bucketing, token extraction, feasibility report. Credited toward build.", featured: false },
  { name: "Core Migration", price: "$5,000–$15,000", blurb: "Full Expo app, 1:1 design system, native navigation, store-ready builds.", featured: true },
  { name: "Full SWE Handoff", price: "$15,000–$30,000", blurb: "Core migration + docs, test suite, CI/CD, 30-day support.", featured: false },
];

export default function Pricing() {
  return (
    <main className="min-h-screen bg-surface-alt py-16">
      <div className="max-w-5xl mx-auto px-6 flex flex-col gap-10">
        {/* Deliberate off-grid arbitrary value: exercises E_OFFGRID_PX. Do not "fix" silently — the audit trail decides. */}
        <div className="p-[13px] rounded-md bg-surface-base text-sm text-ink-600">
          Acme pricing is flat and productized — the package is the package; scope and price move together.
        </div>

        <header className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold text-ink-900 m-0">Same design system. Native feel. Owned source.</h1>
          <p className="text-lg text-ink-600 m-0">Not a wrapper. Not a rewrite. A fidelity migration.</p>
        </header>

        <div className="grid grid-cols-3 gap-6">
          {TIERS.map((tier) => (
            <Card key={tier.name} title={tier.name}>
              <div className="text-2xl font-bold text-ink-900">{tier.price}</div>
              <p className="text-sm text-ink-600 m-0">{tier.blurb}</p>
              <div className="mt-auto pt-4">
                <Button variant={tier.featured ? "primary" : "ghost"}>
                  {tier.featured ? "Book the audit" : "Start with the audit"}
                </Button>
              </div>
            </Card>
          ))}
        </div>

        <footer className="text-xs text-ink-400">
          Retainers from $1,200/mo cover OTA updates, OS bumps and feature parity. See the audit report for the full fidelity checklist.
        </footer>
      </div>
    </main>
  );
}
