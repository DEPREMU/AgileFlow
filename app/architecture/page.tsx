import Link from "next/link";

const patternRows = [
  {
    name: "Factory Method",
    location: "src/patterns/factory/TaskFactory.ts",
    reason:
      "Creates Bug, Feature, and Epic tasks with different defaults without polluting UI components with creation branches.",
  },
  {
    name: "Adapter",
    location: "src/patterns/adapter/IDatabase.ts and src/patterns/adapter/LocalStorageAdapter.ts",
    reason:
      "Keeps business logic independent from localStorage so persistence can move to Vercel KV later with minimal changes.",
  },
  {
    name: "Observer",
    location: "src/patterns/observer/TaskEventManager.ts and src/patterns/observer/observers.ts",
    reason:
      "Broadcasts task lifecycle events to multiple independent consumers: activity log, UI reaction, and toast notifications.",
  },
];

export default function ArchitecturePage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#fff3e6_0%,_#fffaf6_38%,_#f4f4f5_100%)] px-4 py-10 md:px-8">
      <section className="mx-auto w-full max-w-5xl space-y-6 rounded-3xl border border-zinc-200 bg-white/90 p-6 shadow-sm backdrop-blur md:p-8">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-500">System Overview</p>
            <h1 className="mt-1 text-3xl font-semibold text-zinc-900">Architecture and Cost</h1>
          </div>

          <Link
            href="/"
            className="rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-100"
          >
            Back to Board
          </Link>
        </header>

        <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <h2 className="text-lg font-semibold text-emerald-800">Monthly Cost: 0 USD</h2>
          <p className="mt-2 text-sm text-emerald-800">
            AgileFlow runs in Vercel Free tier and stores data in browser localStorage through the Adapter layer. No managed database is required for the prototype.
          </p>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-emerald-900">
            <li>Hosting: Vercel Free tier (0 USD/month)</li>
            <li>Persistence: Browser localStorage (0 USD/month)</li>
            <li>Database server: Not required for this release (0 USD/month)</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-zinc-900">Pattern Mapping</h2>
          <div className="mt-3 space-y-3">
            {patternRows.map((row) => (
              <article key={row.name} className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
                <h3 className="text-base font-semibold text-zinc-900">{row.name}</h3>
                <p className="mt-1 text-sm text-zinc-700">
                  <span className="font-semibold">Location:</span> {row.location}
                </p>
                <p className="mt-1 text-sm text-zinc-700">{row.reason}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="grid gap-3 md:grid-cols-2">
          <article className="rounded-2xl border border-zinc-200 bg-white p-4">
            <h3 className="text-base font-semibold text-zinc-900">Scalability Path</h3>
            <p className="mt-2 text-sm text-zinc-700">
              The Adapter contract allows introducing a Vercel KV adapter or another remote store without rewriting Kanban logic.
            </p>
          </article>

          <article className="rounded-2xl border border-zinc-200 bg-white p-4">
            <h3 className="text-base font-semibold text-zinc-900">Operational Boundaries</h3>
            <p className="mt-2 text-sm text-zinc-700">
              This release is single-user and browser-scoped by design to stay inside the university budget and deployment constraints.
            </p>
          </article>
        </section>
      </section>
    </main>
  );
}