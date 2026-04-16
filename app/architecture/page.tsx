import Link from "next/link";
import { readFile } from "node:fs/promises";
import path from "node:path";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default async function ArchitecturePage() {
  const [readmeMarkdown, patternsMarkdown] = await Promise.all([
    readFile(path.join(process.cwd(), "README.md"), "utf8"),
    readFile(path.join(process.cwd(), "PATTERNS.md"), "utf8"),
  ]);

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#fff3e6_0%,_#fffaf6_38%,_#f4f4f5_100%)] px-4 py-10 md:px-8">
      <section className="mx-auto w-full max-w-6xl space-y-6 rounded-3xl border border-zinc-200 bg-white/90 p-6 shadow-sm backdrop-blur md:p-8">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-orange-500">
              System Overview
            </p>
            <h1 className="mt-1 text-3xl font-semibold text-zinc-900">
              Architecture and Cost Analysis
            </h1>
            <p className="mt-2 text-sm text-zinc-600">
              Content is rendered dynamically from README.md and PATTERNS.md
              using a server-rendered route.
            </p>
          </div>

          <Link
            href="/"
            className="rounded-xl border border-zinc-300 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 hover:bg-zinc-100"
          >
            Back to Board
          </Link>
        </header>

        <section className="grid gap-4 xl:grid-cols-2">
          <article className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-900">README</h2>
            <div className="markdown-content mt-4">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {readmeMarkdown}
              </ReactMarkdown>
            </div>
          </article>

          <article className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
            <h2 className="text-xl font-semibold text-zinc-900">PATTERNS</h2>
            <div className="markdown-content mt-4">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {patternsMarkdown}
              </ReactMarkdown>
            </div>
          </article>
        </section>
      </section>
    </main>
  );
}
