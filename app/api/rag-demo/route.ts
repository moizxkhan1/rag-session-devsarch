import { NextResponse } from "next/server";
import { peekRagDemoIndex } from "@/lib/rag-demo/cache";
import { embedQueryVector, denseSearchWithVector } from "@/lib/rag-demo/index";
import { hybridSearch, llmRerank } from "@/lib/rag-demo/retrieval";
import { generateAnswer } from "@/lib/rag-demo/answer";
import type { ChunkingMode, EmbeddingMode, RagDemoResponse, RetrievalMode } from "@/lib/rag-demo/types";

export const runtime = "nodejs";

function nowMs() {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

function overlapCounts(a: string[], b: string[], c: string[]) {
  const A = new Set(a);
  const B = new Set(b);
  const C = new Set(c);

  const denseAndHybrid = Array.from(A).filter((x) => B.has(x)).length;
  const denseAndRerank = Array.from(A).filter((x) => C.has(x)).length;
  const hybridAndRerank = Array.from(B).filter((x) => C.has(x)).length;
  const allThree = Array.from(A).filter((x) => B.has(x) && C.has(x)).length;

  return { denseAndHybrid, denseAndRerank, hybridAndRerank, allThree };
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<{
      query: string;
      embeddingMode: EmbeddingMode;
      chunkingMode: ChunkingMode;
      k: number;
      generateAnswers: boolean;
    }>;

    const query = (body.query ?? "").trim();
    if (!query) return NextResponse.json({ error: "Missing query" }, { status: 400 });

    const embeddingMode: EmbeddingMode = body.embeddingMode === "enriched" ? "enriched" : "plain";
    const chunkingMode: ChunkingMode = body.chunkingMode === "semantic" ? "semantic" : "section";
    const k = Math.min(10, Math.max(1, Number.isFinite(body.k) ? (body.k as number) : 1));
    const generateAnswersFlag = Boolean(body.generateAnswers);

    const embeddingModel = "text-embedding-3-small";
    const rerankModel = "gpt-4o-mini";

    const t0 = nowMs();
    const index = peekRagDemoIndex(chunkingMode);
    if (!index) {
      return NextResponse.json(
        { error: "Index not initialized. Click Init/Reindex for the selected chunking mode." },
        { status: 409 },
      );
    }
    const status = "warm" as const;
    const tIndex = nowMs();

    const qVec = await embedQueryVector({ embeddingModel, query });
    const tEmbed = nowMs();

    const denseIdx = index.dense[embeddingMode];
    const denseTopK = denseSearchWithVector({ index: denseIdx, queryVector: qVec, k });
    const tDense = nowMs();

    const { topK: hybridTopK, candidates } = await hybridSearch({
      dense: denseIdx,
      bm25: index.bm25,
      chunks: index.chunks,
      query,
      queryVector: qVec,
      k,
    });
    const tHybrid = nowMs();

    const rerankedTopK = await llmRerank({
      model: rerankModel,
      query,
      candidates: candidates.slice(0, Math.max(20, k)),
      topK: k,
    });
    const tRerank = nowMs();

    const denseIds = denseTopK.map((r) => r.chunk.id);
    const hybridIds = hybridTopK.map((r) => r.chunk.id);
    const rerankIds = rerankedTopK.map((r) => r.chunk.id);

    const runs: RagDemoResponse["runs"] = {
      dense: {
        mode: "dense",
        embeddingMode,
        topK: denseTopK,
        timingsMs: {
          index: Math.round(tIndex - t0),
          queryEmbed: Math.round(tEmbed - tIndex),
          retrieve: Math.round(tDense - tEmbed),
        },
      },
      hybrid: {
        mode: "hybrid",
        embeddingMode,
        topK: hybridTopK,
        timingsMs: {
          retrieve: Math.round(tHybrid - tDense),
        },
      },
      hybrid_rerank: {
        mode: "hybrid_rerank",
        embeddingMode,
        topK: rerankedTopK,
        timingsMs: {
          rerank: Math.round(tRerank - tHybrid),
        },
      },
    };

    const response: RagDemoResponse = {
      query,
      embeddingMode,
      chunkingMode,
      k,
      index: {
        chunkCount: index.chunks.length,
        embeddingModel,
        status,
      },
      runs,
      overlap: overlapCounts(denseIds, hybridIds, rerankIds),
    };

    if (generateAnswersFlag) {
      const answers: RagDemoResponse["answers"] = {};
      const modes: RetrievalMode[] = ["dense", "hybrid", "hybrid_rerank"];
      for (const mode of modes) {
        const ctx = runs[mode].topK;
        answers[mode] = await generateAnswer({ model: rerankModel, query, context: ctx });
      }
      response.answers = answers;
    }

    return NextResponse.json(response);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
