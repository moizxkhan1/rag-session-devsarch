"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, Zap, Brain, Clock, Layers, ArrowRight, Home, Info, CheckCircle2, FileText } from "lucide-react";
import type { ChunkingMode, EmbeddingMode, RagDemoResponse, RetrievalMode } from "@/lib/rag-demo/types";

const exampleQueries = [
  "What does E0217 mean and how do I fix it?",
  "Where is the payment reconciliation endpoint?",
  "Customers ask for the 'payments reconcile endpoint' - what's the exact path?",
  "How much parental leave do non-primary caregivers get?",
  "My SSO is broken and users are stuck in a login loop - what should I check?",
  "What did we change about PHOENIX_RETRY_MAX after the incident?",
  "What does RAG_HYBRID_RRF_K do?",
  "Is PTO the same thing as vacation?",
  "What is Mercury, and how is it different from Phoenix?",
  "What is Phoenix? (Gateway vs mythical bird)",
];

function hashToColorClass(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  const palette = [
    "bg-blue-500/10 border-blue-500/20 text-blue-200",
    "bg-emerald-500/10 border-emerald-500/20 text-emerald-200",
    "bg-violet-500/10 border-violet-500/20 text-violet-200",
    "bg-amber-500/10 border-amber-500/20 text-amber-200",
    "bg-rose-500/10 border-rose-500/20 text-rose-200",
    "bg-cyan-500/10 border-cyan-500/20 text-cyan-200",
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
  const [chunkingMode, setChunkingMode] = useState<ChunkingMode>("section");
  const [embeddingMode, setEmbeddingMode] = useState<EmbeddingMode>("plain");
  const [k, setK] = useState(1);
  const [generateAnswers, setGenerateAnswers] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [initLoading, setInitLoading] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);
  const [initInfo, setInitInfo] = useState<null | { chunkingMode: ChunkingMode; chunkCount: number; embeddingModel: string }>(
    null,
  );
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
        body: JSON.stringify({ query, chunkingMode, embeddingMode, k, generateAnswers }),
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

  async function initIndex() {
    setInitLoading(true);
    setInitError(null);
    try {
      const res = await fetch("/api/rag-demo/init", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chunkingMode }),
      });
      const json = (await res.json()) as
        | { chunkingMode: ChunkingMode; chunkCount: number; embeddingModel: string; status: string }
        | { error: string };
      if (!res.ok) throw new Error("error" in json ? json.error : "Init failed");
      if ("chunkCount" in json) {
        setInitInfo({ chunkingMode: json.chunkingMode, chunkCount: json.chunkCount, embeddingModel: json.embeddingModel });
      }
      setData(null);
    } catch (e) {
      setInitError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setInitLoading(false);
    }
  }

  const runs = data?.runs;

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 selection:bg-blue-500/30">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-900/10 blur-[150px] rounded-full" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-purple-900/10 blur-[150px] rounded-full" />
      </div>

      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-12">
        <header className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h1 className="text-3xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-white via-zinc-200 to-zinc-500">
              RAG Retrieval Comparison
            </h1>
            <div className="flex items-center gap-3">
              <Link className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-zinc-500 hover:text-white transition-colors px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 backdrop-blur-md group" href="/corpus">
                <FileText size={14} className="group-hover:-translate-y-0.5 transition-transform" />
                View Corpus
              </Link>
              <Link className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-zinc-500 hover:text-white transition-colors px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 backdrop-blur-md group" href="/">
                <Home size={14} className="group-hover:-translate-y-0.5 transition-transform" />
                Home
              </Link>
            </div>
          </div>
          <p className="text-sm font-medium text-zinc-400 max-w-2xl">
            Pick a chunking mode, click Init/Reindex, then compare Dense vs Hybrid vs Rerank (and plain vs context-enriched embeddings).
          </p>
        </header>

        <section className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-2xl">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-black uppercase tracking-widest text-zinc-500 px-1">Query</label>
              <div className="flex flex-col gap-3 md:flex-row">
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="h-12 w-full rounded-xl border border-white/10 bg-black/40 px-4 text-sm text-white outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-zinc-600"
                  placeholder="Enter your question here…"
                />
                <button
                  onClick={run}
                  disabled={loading || query.trim().length === 0}
                  className="h-12 shrink-0 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-8 text-sm font-bold text-white shadow-[0_0_20px_rgba(37,99,235,0.3)] transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40 disabled:hover:scale-100 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      <span>Running…</span>
                    </>
                  ) : (
                    <>
                      <Zap size={16} fill="currentColor" />
                      <span>Run Comparison</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-6 pt-4 border-t border-white/5 mt-2">
              <div className="flex flex-wrap items-start gap-x-10 gap-y-6">
                <div className="flex flex-col gap-2.5">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 px-1">Chunking</span>
                  <div className="flex items-center gap-3">
                    <div className="flex gap-1.5 p-1 rounded-xl bg-black/40 border border-white/5 h-11 items-center">
                      <button
                        onClick={() => setChunkingMode("section")}
                        className={`h-9 rounded-lg px-4 text-xs font-bold transition-all ${
                          chunkingMode === "section"
                            ? "bg-white/10 text-white shadow-lg"
                            : "text-zinc-500 hover:text-zinc-300"
                        }`}
                      >
                        Section
                      </button>
                      <button
                        onClick={() => setChunkingMode("semantic")}
                        className={`h-9 rounded-lg px-4 text-xs font-bold transition-all ${
                          chunkingMode === "semantic"
                            ? "bg-white/10 text-white shadow-lg"
                            : "text-zinc-500 hover:text-zinc-300"
                        }`}
                      >
                        Semantic
                      </button>
                    </div>
                    <button
                      onClick={initIndex}
                      disabled={initLoading}
                      className="h-11 rounded-xl border border-blue-500/20 bg-blue-500/5 px-5 text-[10px] font-black uppercase tracking-widest text-blue-400 hover:bg-blue-500/10 transition-all disabled:opacity-40 flex items-center justify-center gap-2 min-w-[120px]"
                    >
                      {initLoading ? (
                        <>
                          <div className="h-3 w-3 animate-spin rounded-full border-2 border-blue-400/30 border-t-blue-400" />
                          <span>Initializing…</span>
                        </>
                      ) : (
                        "Init/Reindex"
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 px-1">Embeddings</span>
                  <div className="flex gap-1.5 p-1 rounded-xl bg-black/40 border border-white/5 h-11 items-center">
                    <button
                      onClick={() => setEmbeddingMode("plain")}
                      className={`h-9 rounded-lg px-4 text-xs font-bold transition-all ${
                        embeddingMode === "plain"
                          ? "bg-white/10 text-white shadow-lg"
                          : "text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      Plain
                    </button>
                    <button
                      onClick={() => setEmbeddingMode("enriched")}
                      className={`h-9 rounded-lg px-4 text-xs font-bold transition-all ${
                        embeddingMode === "enriched"
                          ? "bg-white/10 text-white shadow-lg"
                          : "text-zinc-500 hover:text-zinc-300"
                      }`}
                    >
                      Enriched
                    </button>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 px-1">Top-K</span>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={k}
                    onChange={(e) => setK(Math.max(1, Math.min(10, Number(e.target.value) || 1)))}
                    className="h-11 w-20 rounded-xl border border-white/5 bg-black/40 px-4 text-sm text-white outline-none focus:ring-1 focus:ring-white/20 transition-all font-bold"
                  />
                </div>

                <div className="flex flex-col gap-2.5">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500 px-1">Options</span>
                  <div className="flex items-center h-11">
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div className="relative">
                        <input
                          type="checkbox"
                          checked={generateAnswers}
                          onChange={(e) => setGenerateAnswers(e.target.checked)}
                          className="peer sr-only"
                        />
                        <div className="h-5 w-9 rounded-full bg-white/5 border border-white/10 transition-colors peer-checked:bg-blue-600/50 peer-checked:border-blue-500/50" />
                        <div className="absolute left-1 top-1 h-3 w-3 rounded-full bg-zinc-500 transition-all peer-checked:left-5 peer-checked:bg-white" />
                      </div>
                      <span className="text-[11px] font-bold uppercase tracking-widest text-zinc-400 group-hover:text-zinc-200 transition-colors">Generate answers</span>
                    </label>
                  </div>
                </div>
              </div>

              {data ? (
                <div className="w-full text-[10px] font-mono tracking-tight text-zinc-500 bg-white/5 px-4 py-2 rounded-xl border border-white/5">
                  INDEX: <span className="text-zinc-300">{data.index.status}</span> | CHUNKS:{" "}
                  <span className="text-zinc-300">{data.index.chunkCount}</span> | MODEL:{" "}
                  <span className="text-zinc-300">{data.index.embeddingModel}</span>
                </div>
              ) : initInfo && initInfo.chunkingMode === chunkingMode ? (
                <div className="w-full text-[10px] font-mono tracking-tight text-zinc-500 bg-white/5 px-4 py-2 rounded-xl border border-white/5">
                  READY: <span className="text-zinc-300">{chunkingMode}</span> | CHUNKS:{" "}
                  <span className="text-zinc-300">{initInfo.chunkCount}</span> | MODEL:{" "}
                  <span className="text-zinc-300">{initInfo.embeddingModel}</span>
                </div>
              ) : null}
            </div>



            <div className="flex flex-wrap gap-2 pt-2">
              {exampleQueries.map((q) => (
                <button
                  key={q}
                  onClick={() => setQuery(q)}
                  className="group flex items-center gap-2 rounded-lg border border-white/5 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-zinc-400 transition-all hover:bg-white/10 hover:text-zinc-200 hover:border-white/10"
                >
                  {q}
                  <ArrowRight size={12} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                </button>
              ))}
            </div>
          </div>
          {error ? <div className="mt-4 rounded-xl bg-red-500/10 border border-red-500/20 p-3 text-xs font-medium text-red-400">{error}</div> : null}
          {initError ? <div className="mt-3 rounded-xl bg-red-500/10 border border-red-500/20 p-3 text-xs font-medium text-red-400">{initError}</div> : null}
        </section>

        {data ? (
          <section className="grid gap-6 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-6 shadow-2xl md:grid-cols-2">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-zinc-500">
                <Layers size={14} />
                Retrieval Overlap (Top-{data.k})
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Dense ∩ Hybrid", val: data.overlap.denseAndHybrid },
                  { label: "Dense ∩ Rerank", val: data.overlap.denseAndRerank },
                  { label: "Hybrid ∩ Rerank", val: data.overlap.hybridAndRerank },
                  { label: "All Three", val: data.overlap.allThree },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between rounded-xl border border-white/5 bg-black/20 p-3">
                    <span className="text-[11px] font-medium text-zinc-400">{item.label}</span>
                    <span className="text-sm font-black text-white">{item.val}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-zinc-500">
                <Clock size={14} />
                Latency Metrics
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  { label: "Index Load", val: runs?.dense.timingsMs.index },
                  { label: "Query Embed", val: runs?.dense.timingsMs.queryEmbed },
                  { label: "Dense Search", val: runs?.dense.timingsMs.retrieve },
                  { label: "LLM Rerank", val: runs?.hybrid_rerank.timingsMs.rerank },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between rounded-xl border border-white/5 bg-black/20 p-3">
                    <span className="text-[11px] font-medium text-zinc-400">{item.label}</span>
                    <span className="text-sm font-black text-white">{item.val ?? 0}ms</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {runs ? (
          <section className="grid gap-6 md:grid-cols-3">
            {(["dense", "hybrid", "hybrid_rerank"] as const).map((mode) => (
              <div
                key={mode}
                className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl p-5 shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-white/5 pb-4">
                  <div className="flex items-center gap-2">
                    {mode === "dense" && <Layers size={14} className="text-blue-400" />}
                    {mode === "hybrid" && <Zap size={14} className="text-blue-400" />}
                    {mode === "hybrid_rerank" && <Brain size={14} className="text-blue-400" />}
                    <h2 className="text-xs font-black uppercase tracking-widest text-zinc-200">
                      <ModeTitle mode={mode} />
                    </h2>
                  </div>
                  <span className="text-[10px] font-black text-zinc-500 bg-white/5 px-2 py-0.5 rounded-md border border-white/5">TOP-{data?.k}</span>
                </div>

                <div className="flex flex-col gap-3">
                  {runs[mode].topK.map((r, idx) => (
                    <div
                      key={r.chunk.id}
                      className={`group relative rounded-xl border transition-all hover:scale-[1.01] ${
                        idToColor.get(r.chunk.id) ?? "border-white/5 bg-white/5"
                      } p-4`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <div className="flex items-center gap-2">
                          <span className="flex h-5 w-5 items-center justify-center rounded-md bg-white/10 text-[10px] font-black text-white">
                            {idx + 1}
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-tight text-zinc-400 group-hover:text-zinc-300">
                            {r.chunk.docTitle}
                          </span>
                        </div>
                        <div className="text-[10px] font-mono font-bold text-blue-400 bg-blue-400/10 px-1.5 py-0.5 rounded">
                          {formatScore(r.score)}
                        </div>
                      </div>
                      
                      <div className="text-[11px] font-semibold text-zinc-300 mb-2 leading-tight">
                        {r.chunk.sectionTitle}
                      </div>
                      
                      <p className="text-[12px] leading-relaxed text-zinc-400 line-clamp-4 group-hover:line-clamp-none transition-all">
                        {r.chunk.text}
                      </p>
                      
                      <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-2">
                        <span className="text-[9px] font-mono text-zinc-500">{r.chunk.id}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {data?.answers?.[mode] ? (
                  <div className="mt-2 flex flex-col gap-3 rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
                      <Brain size={48} className="text-blue-500" />
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-blue-400">
                      <CheckCircle2 size={12} />
                      Synthesized Answer
                    </div>
                    <p className="text-xs leading-relaxed text-zinc-200 relative z-10">
                      {data.answers[mode]?.text}
                    </p>
                  </div>
                ) : null}
              </div>
            ))}
          </section>
        ) : (
          <section className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 bg-white/5 p-20 text-center">
            <div className="h-16 w-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-6 shadow-2xl">
              <Search size={32} className="text-zinc-500 opacity-50" />
            </div>
            <h3 className="text-xl font-black text-white mb-2 tracking-tight">Ready to explore</h3>
            <p className="max-w-xs text-sm font-medium text-zinc-500">
              Click Init/Reindex for the chosen chunking mode, then run a query to compare retrieval and answers.
            </p>
          </section>
        )}

        <footer className="mt-8 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-[0.3em] text-zinc-600">
            <span className="h-px w-8 bg-white/5" />
            <span>RAG Retrieval Dashboard</span>
            <span className="h-px w-8 bg-white/5" />
          </div>
          <div className="flex items-center gap-2 text-[11px] text-zinc-500 bg-white/5 px-4 py-2 rounded-full border border-white/5">
            <Info size={14} className="text-blue-500/50" />
            <span>Tip: Click <span className="font-mono text-zinc-300">Init/Reindex</span> after switching chunking modes.</span>
          </div>
        </footer>
      </div>
    </div>

  );
}
