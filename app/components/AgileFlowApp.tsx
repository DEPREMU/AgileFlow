"use client";

import Link from "next/link";
import { ActivityLog, ToastStack } from "@/app/components/ActivityLog";
import { AgileFlowProvider } from "@/app/components/AgileFlowContext";
import { KanbanBoard } from "@/app/components/KanbanBoard";

export function AgileFlowApp() {
  return (
    <AgileFlowProvider>
      <div className="relative min-h-screen bg-[radial-gradient(circle_at_top_left,_#fff1e7_0%,_#fff9f4_42%,_#f3f4f6_100%)] px-4 py-8 md:px-8">
        <main className="mx-auto w-full max-w-7xl">
          <header className="mb-6 rounded-3xl border border-zinc-200 bg-white/85 p-6 shadow-sm backdrop-blur">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-500">Evidence 4</p>
                <h1 className="mt-1 text-3xl font-semibold text-zinc-900">AgileFlow Kanban Board</h1>
                <p className="mt-2 max-w-3xl text-sm text-zinc-600">
                  A production-ready board using Factory Method, Adapter, and Observer patterns with a zero-dollar monthly run cost on Vercel Free.
                </p>
              </div>

              <Link
                href="/architecture"
                className="rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-100"
              >
                System Architecture and Cost
              </Link>
            </div>
          </header>

          <section className="flex flex-col gap-4 xl:flex-row">
            <KanbanBoard />
            <ActivityLog />
          </section>
        </main>
      </div>

      <ToastStack />
    </AgileFlowProvider>
  );
}