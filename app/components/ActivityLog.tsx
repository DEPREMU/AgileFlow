"use client";

import { useAgileFlow } from "@/app/components/AgileFlowContext";

function formatTime(value: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function ActivityLog() {
  const { activities } = useAgileFlow();

  return (
    <aside className="w-full rounded-3xl border border-zinc-200 bg-white/80 p-4 shadow-sm backdrop-blur xl:w-[360px]">
      <h2 className="mb-4 text-lg font-semibold text-zinc-900">Activity Log</h2>

      <div className="max-h-[560px] space-y-3 overflow-auto pr-1">
        {activities.length === 0 ? (
          <p className="rounded-xl border border-dashed border-zinc-300 p-3 text-sm text-zinc-500">
            Your activity history will appear here.
          </p>
        ) : (
          activities.map((entry) => (
            <article key={entry.id} className="rounded-xl border border-zinc-200 bg-white p-3">
              <p className="text-sm text-zinc-800">{entry.message}</p>
              <p className="mt-1 text-xs font-semibold uppercase text-zinc-500">{formatTime(entry.timestamp)}</p>
            </article>
          ))
        )}
      </div>
    </aside>
  );
}

export function ToastStack() {
  const { toasts, dismissToast } = useAgileFlow();

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-50 w-full max-w-xs space-y-2">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto rounded-xl border border-zinc-200 bg-white p-3 shadow-lg transition"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-start justify-between gap-3">
            <p className="text-sm font-medium text-zinc-800">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-xs font-semibold text-zinc-500 hover:text-zinc-900"
            >
              Close
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}