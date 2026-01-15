import { chatText } from "./openai";
import { RetrievedChunk } from "./types";

export async function generateAnswer(opts: {
  model: string;
  query: string;
  context: RetrievedChunk[];
}): Promise<{ text: string; citations: string[] }> {
  const citations = opts.context.map((c) => c.chunk.id);
  const contextBlock = opts.context
    .map(
      (c) =>
        `[${c.chunk.id}] (${c.chunk.docTitle} > ${c.chunk.sectionTitle})\n` +
        `${c.chunk.text.trim()}\n`,
    )
    .join("\n");

  const text = await chatText({
    model: opts.model,
    system:
      "Answer the user's question using ONLY the provided context. " +
      "If the context is insufficient, say you don't know. " +
      "Include citations as [chunk_id] inline where relevant.",
    user: `Query:\n${opts.query}\n\nContext:\n${contextBlock}`,
  });

  return { text, citations };
}

