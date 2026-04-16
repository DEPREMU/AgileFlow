"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ActivityLog, ToastStack } from "@/app/components/ActivityLog";
import {
  AgileFlowProvider,
  useAgileFlow,
} from "@/app/components/AgileFlowContext";
import { KanbanBoard } from "@/app/components/KanbanBoard";

function CollaborationControls() {
  const { currentUser, collaborationMode, signIn, signOut, isAuthenticating } =
    useAgileFlow();
  const [candidateUser, setCandidateUser] = useState("student-team");
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const result = await signIn(candidateUser);
    if (!result.ok) {
      setError(result.error ?? "Authentication failed");
      return;
    }

    setError(null);
  };

  return (
    <section className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-500">
            Collaboration Mode
          </p>
          <p className="mt-1 text-sm text-zinc-700">
            {collaborationMode === "Cloud"
              ? `Cloud API enabled for user ${currentUser ?? "unknown"}`
              : "Local adapter mode (single device)"}
          </p>
        </div>

        {collaborationMode === "Cloud" ? (
          <button
            type="button"
            onClick={() => void signOut()}
            disabled={isAuthenticating}
            className="rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-100 disabled:opacity-60"
          >
            Sign Out
          </button>
        ) : (
          <form
            onSubmit={handleSignIn}
            className="flex flex-wrap items-center gap-2"
          >
            <input
              value={candidateUser}
              onChange={(event) => setCandidateUser(event.target.value)}
              placeholder="user-id"
              className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none ring-orange-300 focus:ring-2"
            />
            <button
              type="submit"
              disabled={isAuthenticating}
              className="rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:opacity-60"
            >
              Connect Cloud
            </button>
          </form>
        )}
      </div>

      {error ? <p className="mt-2 text-sm text-rose-600">{error}</p> : null}
    </section>
  );
}

function AgileFlowShell() {
  return (
    <div className="relative min-h-screen bg-[radial-gradient(circle_at_top_left,_#fff1e7_0%,_#fff9f4_42%,_#f3f4f6_100%)] px-4 py-8 md:px-8">
      <main className="mx-auto w-full max-w-7xl">
        <header className="mb-6 rounded-3xl border border-zinc-200 bg-white/85 p-6 shadow-sm backdrop-blur">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-500">
                Evidence 4
              </p>
              <h1 className="mt-1 text-3xl font-semibold text-zinc-900">
                AgileFlow Kanban Board
              </h1>
              <p className="mt-2 max-w-3xl text-sm text-zinc-600">
                A production-ready board using Factory Method, Adapter, and
                Observer patterns with a zero-dollar monthly run cost on Vercel
                Free.
              </p>
            </div>

            <Link
              href="/architecture"
              className="rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-100"
            >
              System Architecture and Cost
            </Link>
          </div>

          <div className="mt-4">
            <CollaborationControls />
          </div>
        </header>

        <section className="flex flex-col gap-4 xl:flex-row">
          <KanbanBoard />
          <ActivityLog />
        </section>
      </main>
    </div>
  );
}

export function AgileFlowApp() {
  return (
    <AgileFlowProvider>
      <AgileFlowShell />

      <ToastStack />
    </AgileFlowProvider>
  );
}
