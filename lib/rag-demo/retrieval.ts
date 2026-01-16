import { chatJson } from "./openai";
import { Bm25Index } from "./bm25";
import { DenseIndex, bm25Search, denseSearchWithVector } from "./index";
import { RagChunk, RetrievedChunk } from "./types";

export function rrfFuse(opts: {
  denseRanked: RetrievedChunk[];
  bm25Ranked: RetrievedChunk[];
  k: number;
  rrfK?: number;
}): RetrievedChunk[] {
  const rrfK = opts.rrfK ?? 60;
  const scores = new Map<string, { chunk: RagChunk; score: number }>();

  const add = (ranked: RetrievedChunk[]) => {
    for (let i = 0; i < ranked.length; i++) {
      const { chunk } = ranked[i];
      const inc = 1 / (rrfK + i + 1);
      const prev = scores.get(chunk.id);
      if (prev) prev.score += inc;
      else scores.set(chunk.id, { chunk, score: inc });
    }
  };

  add(opts.denseRanked);
  add(opts.bm25Ranked);

  return Array.from(scores.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, opts.k)
    .map((x) => ({ chunk: x.chunk, score: x.score }));
}

export async function hybridSearch(opts: {
  dense: DenseIndex;
  bm25: Bm25Index;
  chunks: RagChunk[];
  query: string;
  queryVector: number[];
  k: number;
}): Promise<{ topK: RetrievedChunk[]; candidates: RetrievedChunk[] }> {
  const denseTop = denseSearchWithVector({ index: opts.dense, queryVector: opts.queryVector, k: Math.max(20, opts.k) });
  const bm25Top = bm25Search({ index: opts.bm25, chunks: opts.chunks, query: opts.query, k: Math.max(20, opts.k) });

  const fusedCandidates = rrfFuse({ denseRanked: denseTop, bm25Ranked: bm25Top, k: Math.max(20, opts.k), rrfK: 60 });
  return { topK: fusedCandidates.slice(0, opts.k), candidates: fusedCandidates };
}

export async function llmRerank(opts: {
  model: string;
  query: string;
  candidates: RetrievedChunk[];
  topK: number;
}): Promise<RetrievedChunk[]> {
  const compact = opts.candidates.map((c) => ({
    id: c.chunk.id,
    doc: c.chunk.docTitle,
    section: c.chunk.sectionTitle,
    text: c.chunk.text.slice(0, 650),
  }));

  const payload = await chatJson({
    model: opts.model,
    system:
      "You are a reranker. Score each candidate passage for relevance AND direct answerability for the query. " +
      "Prefer passages that contain the specific facts requested (exact endpoint paths, exact config keys, exact error meanings). " +
      "If a passage is only tangentially related or just points to another document, score it lower. " +
      "Return strict JSON: {\"scores\":[{\"id\":\"...\",\"score\":0.0}]}. " +
      "Score is 0..1 (1 = highly relevant). Do not include any extra keys.",
    user: JSON.stringify({ query: opts.query, candidates: compact }),
  });

  const scores = new Map<string, number>();
  const raw = payload as { scores?: Array<{ id?: string; score?: number }> };
  for (const s of raw.scores ?? []) {
    if (!s.id) continue;
    const score = typeof s.score === "number" && Number.isFinite(s.score) ? s.score : 0;
    scores.set(s.id, Math.max(0, Math.min(1, score)));
  }

  const reranked = opts.candidates
    .map((c) => ({ chunk: c.chunk, score: scores.get(c.chunk.id) ?? 0 }))
    .sort((a, b) => b.score - a.score)
    .slice(0, opts.topK);

  return reranked;
}
