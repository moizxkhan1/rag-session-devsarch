import { NextResponse } from "next/server";
import { initRagDemoIndex } from "@/lib/rag-demo/cache";
import type { ChunkingMode } from "@/lib/rag-demo/types";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<{ chunkingMode: ChunkingMode }>;
    const chunkingMode: ChunkingMode = body.chunkingMode === "semantic" ? "semantic" : "section";

    const embeddingModel = "text-embedding-3-small";
    const { index } = await initRagDemoIndex({ embeddingModel, chunkingMode });

    return NextResponse.json({
      chunkingMode,
      embeddingModel,
      chunkCount: index.chunks.length,
      status: "ready",
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

