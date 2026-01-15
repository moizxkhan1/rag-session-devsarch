import { buildBm25Index, bm25Scores, Bm25Index } from "./bm25";
import { embedTexts } from "./openai";
import { normalize, cosineSimilarity } from "./vector";
import { EmbeddingMode, RagChunk, RetrievedChunk } from "./types";

export type DenseIndex = {
  embeddingModel: string;
  embeddingMode: EmbeddingMode;
  chunks: RagChunk[];
  vectors: number[][];
};

export type RagIndex = {
  chunks: RagChunk[];
  bm25: Bm25Index;
  dense: Record<EmbeddingMode, DenseIndex>;
  embeddingModel: string;
};

function enrichChunkText(chunk: RagChunk): string {
  return `Doc: ${chunk.docTitle}\nSection: ${chunk.sectionTitle}\n\n${chunk.text}`;
}

async function buildDenseIndex(opts: {
  chunks: RagChunk[];
  embeddingModel: string;
  embeddingMode: EmbeddingMode;
}): Promise<DenseIndex> {
  const inputs = opts.chunks.map((c) => (opts.embeddingMode === "enriched" ? enrichChunkText(c) : c.text));
  const vectors: number[][] = [];
  const batchSize = 128;
  for (let i = 0; i < inputs.length; i += batchSize) {
    const batch = inputs.slice(i, i + batchSize);
    const embedded = await embedTexts({ model: opts.embeddingModel, input: batch });
    for (const v of embedded) vectors.push(normalize(v));
  }

  return { embeddingModel: opts.embeddingModel, embeddingMode: opts.embeddingMode, chunks: opts.chunks, vectors };
}

export async function buildRagIndex(opts: { chunks: RagChunk[]; embeddingModel: string }): Promise<RagIndex> {
  const bm25 = buildBm25Index(opts.chunks.map((c) => `${c.docTitle}\n${c.sectionTitle}\n${c.text}`));
  const [plain, enriched] = await Promise.all([
    buildDenseIndex({ chunks: opts.chunks, embeddingModel: opts.embeddingModel, embeddingMode: "plain" }),
    buildDenseIndex({ chunks: opts.chunks, embeddingModel: opts.embeddingModel, embeddingMode: "enriched" }),
  ]);

  return {
    chunks: opts.chunks,
    bm25,
    dense: { plain, enriched },
    embeddingModel: opts.embeddingModel,
  };
}

export async function embedQueryVector(opts: { embeddingModel: string; query: string }): Promise<number[]> {
  const [vec] = await embedTexts({ model: opts.embeddingModel, input: [opts.query] });
  return normalize(vec);
}

export function denseSearchWithVector(opts: { index: DenseIndex; queryVector: number[]; k: number }): RetrievedChunk[] {
  const scored: RetrievedChunk[] = [];
  for (let i = 0; i < opts.index.chunks.length; i++) {
    const score = cosineSimilarity(opts.queryVector, opts.index.vectors[i]);
    scored.push({ chunk: opts.index.chunks[i], score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, opts.k);
}

export function bm25Search(opts: { index: Bm25Index; chunks: RagChunk[]; query: string; k: number }): RetrievedChunk[] {
  const scores = bm25Scores(opts.index, opts.query);
  const scored: RetrievedChunk[] = scores.map((s, i) => ({ chunk: opts.chunks[i], score: s }));
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, opts.k);
}
