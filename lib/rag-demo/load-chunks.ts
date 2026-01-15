import { ChunkingMode, RagChunk } from "./types";
import { loadRagDemoCorpusMarkdown, parseSectionBlocks, sectionChunkBlocks } from "./corpus";
import { semanticChunkBlocks } from "./semantic-chunking";

export async function loadRagDemoChunks(opts: {
  chunkingMode: ChunkingMode;
  embeddingModel: string;
}): Promise<RagChunk[]> {
  const md = await loadRagDemoCorpusMarkdown();
  const blocks = parseSectionBlocks(md);

  if (opts.chunkingMode === "semantic") {
    return semanticChunkBlocks({ blocks, embeddingModel: opts.embeddingModel });
  }

  return sectionChunkBlocks(blocks);
}

