export type EmbeddingMode = "plain" | "enriched";

export type ChunkingMode = "section" | "semantic";

export type RetrievalMode = "dense" | "hybrid" | "hybrid_rerank";

export type RagChunk = {
  id: string;
  docTitle: string;
  sectionTitle: string;
  text: string;
};

export type RetrievedChunk = {
  chunk: RagChunk;
  score: number;
};

export type RetrievalRun = {
  mode: RetrievalMode;
  embeddingMode: EmbeddingMode;
  topK: RetrievedChunk[];
  timingsMs: Record<string, number>;
};

export type RagDemoResponse = {
  query: string;
  embeddingMode: EmbeddingMode;
  chunkingMode?: ChunkingMode;
  k: number;
  index: {
    chunkCount: number;
    embeddingModel: string;
    status: "warm" | "cold";
  };
  runs: Record<RetrievalMode, RetrievalRun>;
  overlap: {
    denseAndHybrid: number;
    denseAndRerank: number;
    hybridAndRerank: number;
    allThree: number;
  };
  answers?: Partial<Record<RetrievalMode, { text: string; citations: string[] }>>;
};
