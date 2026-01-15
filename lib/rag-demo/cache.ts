import { loadRagDemoChunks } from "./load-chunks";
import { buildRagIndex, RagIndex } from "./index";
import { ChunkingMode } from "./types";

declare global {
  var __ragDemoIndices: Partial<Record<ChunkingMode, RagIndex>> | undefined;
}

export function peekRagDemoIndex(chunkingMode: ChunkingMode) {
  return globalThis.__ragDemoIndices?.[chunkingMode];
}

export async function initRagDemoIndex(opts: { embeddingModel: string; chunkingMode: ChunkingMode }) {
  globalThis.__ragDemoIndices = globalThis.__ragDemoIndices ?? {};
  const chunks = await loadRagDemoChunks({ chunkingMode: opts.chunkingMode, embeddingModel: opts.embeddingModel });
  const index = await buildRagIndex({ chunks, embeddingModel: opts.embeddingModel });
  globalThis.__ragDemoIndices[opts.chunkingMode] = index;
  return { index, status: "cold" as const };
}
