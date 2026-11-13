import Button from "../components/Button";

export default function Home() {
  return (
    <main className="min-h-screen bg-surface-alt">
      <header className="max-w-5xl mx-auto px-6 pt-12 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="inline-block w-8 h-8 rounded-full bg-brand-500" aria-hidden="true" />
          <strong className="text-xl text-ink-900">Acme</strong>
        </div>
        <nav className="flex items-center gap-6 text-ink-600">
          <a href="/pricing" className="hover:text-ink-900 no-underline">Pricing</a>
          <a href="/settings" className="hover:text-ink-900 no-underline">Settings</a>
        </nav>
      </header>

      <section className="max-w-5xl mx-auto px-6 pt-24 pb-16 grid grid-cols-2 gap-12 items-center">
        <div className="flex flex-col gap-6">
          <h1 className="text-4xl leading-tight font-bold text-ink-900 m-0">
            Subscription analytics,<br />without the spreadsheet.
          </h1>
          <p className="text-lg text-ink-600 m-0">
            Acme watches every trial, renewal and churn signal across your Stripe account,
            and tells you what to do next.
          </p>
          <div className="flex gap-4 items-center">
            {/* Plain anchor: exercises the a → expo-router Link transform */}
            <a href="/pricing" className="inline-flex items-center justify-center rounded-md px-6 py-3 font-semibold text-base bg-brand-500 text-white hover:bg-brand-600 no-underline">
              See pricing
            </a>
            <Button variant="ghost">Watch the 2-min tour</Button>
          </div>
          {/* Known-unmapped utility: exercises the W_CLASS_UNMAPPED audit path. */}
          <span className="holo-shimmer text-xs text-ink-400">Trusted by 400+ SaaS teams</span>
        </div>
        <div className="rounded-lg bg-surface-base shadow-lg p-6">
          <img src="/hero.png" alt="Acme dashboard preview showing MRR growth, trial conversion and churn risk panels" className="w-full h-auto rounded-md" />
        </div>
      </section>
    </main>
  );
}
