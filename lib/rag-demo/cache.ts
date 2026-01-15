import { loadRagDemoChunks } from "./corpus";
import { buildRagIndex, RagIndex } from "./index";

declare global {
  var __ragDemoIndex: RagIndex | undefined;
}

export async function getRagDemoIndex(opts: { embeddingModel: string }) {
  if (globalThis.__ragDemoIndex) return { index: globalThis.__ragDemoIndex, status: "warm" as const };

  const chunks = await loadRagDemoChunks();
  const index = await buildRagIndex({ chunks, embeddingModel: opts.embeddingModel });
  globalThis.__ragDemoIndex = index;
  return { index, status: "cold" as const };
}
