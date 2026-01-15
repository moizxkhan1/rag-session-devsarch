"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { EmbeddingMode, RagDemoResponse, RetrievalMode } from "@/lib/rag-demo/types";

const exampleQueries = [
  "What does E0217 mean and how do I fix it?",
  "Where is the payment reconciliation endpoint?",
  "How much parental leave do non-primary caregivers get?",
  "My SSO is broken and users are stuck in a login loop — what should I check?",
  "What did we change about PHOENIX_RETRY_MAX after the incident?",
  "What does RAG_HYBRID_RRF_K do?",
  "Is PTO the same thing as vacation?",
  "What is Mercury, and how is it different from Phoenix?",
];

function hashToColorClass(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  const palette = [
    "bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-900",
    "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900",
    "bg-violet-50 dark:bg-violet-950/40 border-violet-200 dark:border-violet-900",
    "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900",
    "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900",
    "bg-cyan-50 dark:bg-cyan-950/40 border-cyan-200 dark:border-cyan-900",
  ];
  return palette[h % palette.length];
}

function ModeTitle({ mode }: { mode: RetrievalMode }) {
  if (mode === "dense") return "Dense (Embeddings)";
  if (mode === "hybrid") return "Hybrid (Dense + BM25 via RRF)";
  return "Hybrid + Rerank (LLM)";
}

function formatScore(score: number) {
  if (!Number.isFinite(score)) return "n/a";
  return score >= 1 ? score.toFixed(3) : score.toFixed(4);
}

export default function DemoPage() {
  const [query, setQuery] = useState(exampleQueries[0]);
  const [embeddingMode, setEmbeddingMode] = useState<EmbeddingMode>("plain");
  const [k, setK] = useState(5);
  const [generateAnswers, setGenerateAnswers] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<RagDemoResponse | null>(null);

  const idToColor = useMemo(() => {
    const map = new Map<string, string>();
    const runs = data?.runs;
    if (!runs) return map;
    const all = ["dense", "hybrid", "hybrid_rerank"] as const;
    for (const m of all) {
      for (const r of runs[m].topK) map.set(r.chunk.id, hashToColorClass(r.chunk.id));
    }
    return map;
  }, [data]);

  async function run() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/rag-demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, embeddingMode, k, generateAnswers }),
      });
      const json = (await res.json()) as RagDemoResponse | { error: string };
      if (!res.ok) throw new Error("error" in json ? json.error : "Request failed");
      setData(json as RagDemoResponse);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  const runs = data?.runs;

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 dark:bg-black dark:text-zinc-100">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-10">
        <header className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">RAG Retrieval Comparison Demo</h1>
            <Link className="text-sm text-zinc-600 hover:underline dark:text-zinc-400" href="/">
              Home
            </Link>
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Compare Dense vs Hybrid vs Hybrid+Rerank. Toggle embeddings mode: plain vs context-enriched document embeddings.
          </p>
        </header>

        <section className="rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex flex-col gap-3">
            <label className="text-sm font-medium">Query</label>
            <div className="flex flex-col gap-2 md:flex-row">
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="h-11 w-full rounded-xl border border-zinc-200 bg-white px-4 text-sm outline-none focus:ring-2 focus:ring-zinc-300 dark:border-zinc-800 dark:bg-black dark:focus:ring-zinc-700"
                placeholder="Ask a question…"
              />
              <button
                onClick={run}
                disabled={loading || query.trim().length === 0}
                className="h-11 shrink-0 rounded-xl bg-zinc-900 px-4 text-sm font-medium text-white disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900"
              >
                {loading ? "Running…" : "Run"}
              </button>
            </div>

            <div className="flex flex-col gap-3 pt-1 md:flex-row md:items-end md:justify-between">
              <div className="flex flex-wrap gap-3">
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-zinc-600 dark:text-zinc-400">Embeddings</span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setEmbeddingMode("plain")}
                      className={`h-9 rounded-lg px-3 text-sm ${
                        embeddingMode === "plain"
                          ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                          : "border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-black"
                      }`}
                    >
                      Plain
                    </button>
                    <button
                      onClick={() => setEmbeddingMode("enriched")}
                      className={`h-9 rounded-lg px-3 text-sm ${
                        embeddingMode === "enriched"
                          ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                          : "border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-black"
                      }`}
                    >
                      Context-enriched
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-xs text-zinc-600 dark:text-zinc-400">Top-K</span>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={k}
                    onChange={(e) => setK(Math.max(1, Math.min(10, Number(e.target.value) || 5)))}
                    className="h-9 w-20 rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none dark:border-zinc-800 dark:bg-black"
                  />
                </div>

                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={generateAnswers}
                    onChange={(e) => setGenerateAnswers(e.target.checked)}
                    className="h-4 w-4"
                  />
                  Generate answers
                </label>
              </div>

              {data ? (
                <div className="text-xs text-zinc-600 dark:text-zinc-400">
                  Index: {data.index.status} · Chunks: {data.index.chunkCount} · Model: {data.index.embeddingModel}
                </div>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {exampleQueries.map((q) => (
                <button
                  key={q}
                  onClick={() => setQuery(q)}
                  className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-black dark:text-zinc-200 dark:hover:bg-zinc-900"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
          {error ? <div className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</div> : null}
        </section>

        {data ? (
          <section className="grid gap-4 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950 md:grid-cols-2">
            <div className="flex flex-col gap-2">
              <div className="text-sm font-medium">Overlap (Top-{data.k})</div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
                  Dense ∩ Hybrid: <span className="font-semibold">{data.overlap.denseAndHybrid}</span>
                </div>
                <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
                  Dense ∩ Rerank: <span className="font-semibold">{data.overlap.denseAndRerank}</span>
                </div>
                <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
                  Hybrid ∩ Rerank: <span className="font-semibold">{data.overlap.hybridAndRerank}</span>
                </div>
                <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
                  All three: <span className="font-semibold">{data.overlap.allThree}</span>
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <div className="text-sm font-medium">Timings</div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
                  Index: <span className="font-semibold">{runs?.dense.timingsMs.index ?? 0}ms</span>
                </div>
                <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
                  Query embed: <span className="font-semibold">{runs?.dense.timingsMs.queryEmbed ?? 0}ms</span>
                </div>
                <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
                  Dense retrieve: <span className="font-semibold">{runs?.dense.timingsMs.retrieve ?? 0}ms</span>
                </div>
                <div className="rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
                  Rerank: <span className="font-semibold">{runs?.hybrid_rerank.timingsMs.rerank ?? 0}ms</span>
                </div>
              </div>
            </div>
          </section>
        ) : null}

        {runs ? (
          <section className="grid gap-4 md:grid-cols-3">
            {(["dense", "hybrid", "hybrid_rerank"] as const).map((mode) => (
              <div
                key={mode}
                className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <h2 className="text-sm font-semibold">
                    <ModeTitle mode={mode} />
                  </h2>
                  <span className="text-xs text-zinc-600 dark:text-zinc-400">Top-{data?.k}</span>
                </div>

                <div className="flex flex-col gap-2">
                  {runs[mode].topK.map((r, idx) => (
                    <div
                      key={r.chunk.id}
                      className={`rounded-xl border p-3 ${idToColor.get(r.chunk.id) ?? "border-zinc-200 dark:border-zinc-800"}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs text-zinc-600 dark:text-zinc-400">#{idx + 1}</div>
                        <div className="text-xs font-medium">score: {formatScore(r.score)}</div>
                      </div>
                      <div className="mt-1 text-xs font-semibold">{r.chunk.docTitle}</div>
                      <div className="text-xs text-zinc-600 dark:text-zinc-400">{r.chunk.sectionTitle}</div>
                      <div className="mt-2 text-xs whitespace-pre-wrap text-zinc-800 dark:text-zinc-200">
                        {r.chunk.text.length > 260 ? `${r.chunk.text.slice(0, 260)}…` : r.chunk.text}
                      </div>
                      <div className="mt-2 text-[11px] text-zinc-500 dark:text-zinc-400">[{r.chunk.id}]</div>
                    </div>
                  ))}
                </div>

                {data?.answers?.[mode] ? (
                  <div className="mt-2 rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs dark:border-zinc-800 dark:bg-black">
                    <div className="text-xs font-semibold">Answer</div>
                    <div className="mt-1 whitespace-pre-wrap text-zinc-800 dark:text-zinc-200">
                      {data.answers[mode]?.text}
                    </div>
                  </div>
                ) : null}
              </div>
            ))}
          </section>
        ) : (
          <section className="rounded-2xl border border-dashed border-zinc-300 bg-white p-8 text-sm text-zinc-600 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-400">
            Run a query to see retrieval results and answers.
          </section>
        )}

        <footer className="pt-4 text-xs text-zinc-500 dark:text-zinc-500">
          Tip: use keyword-heavy queries like <span className="font-mono">E0217</span> or{" "}
          <span className="font-mono">/v1/payments/reconcile</span> to see BM25 influence in Hybrid.
        </footer>
      </div>
    </div>
  );
}
