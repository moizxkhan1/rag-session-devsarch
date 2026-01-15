import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-black dark:text-zinc-100">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-14">
        <header className="flex flex-col gap-2">
          <h1 className="text-3xl font-semibold tracking-tight">RAG Session</h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Two routes: a presentation placeholder and a retrieval comparison demo.
          </p>
        </header>

        <div className="grid gap-4 md:grid-cols-2">
          <Link
            href="/presentation"
            className="rounded-2xl border border-zinc-200 bg-white p-5 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:bg-zinc-900"
          >
            <div className="text-sm font-semibold">Presentation</div>
            <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Renders `dev/presentation.md` for now.</div>
          </Link>

          <Link
            href="/demo"
            className="rounded-2xl border border-zinc-200 bg-white p-5 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:bg-zinc-900"
          >
            <div className="text-sm font-semibold">Demo</div>
            <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Dense vs Hybrid vs Hybrid+Rerank, plus plain vs context-enriched embeddings.
            </div>
          </Link>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
          <div className="font-semibold">Setup</div>
          <div className="mt-1">
            Set <span className="font-mono">OPENAI_API_KEY</span> in your environment before running the demo.
          </div>
        </div>
      </div>
    </div>
  );
}
