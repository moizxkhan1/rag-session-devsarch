import { embedTexts } from "./openai";
import { normalize, cosineSimilarity } from "./vector";
import { RagChunk } from "./types";
import { SectionBlock } from "./corpus";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

function paragraphUnits(text: string): string[] {
  return text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
}

function meanVector(a: number[], b: number[], countA: number): number[] {
  const out = new Array(a.length);
  const countB = 1;
  const denom = countA + countB;
  for (let i = 0; i < a.length; i++) {
    out[i] = (a[i] * countA + b[i] * countB) / denom;
  }
  return out;
}

export async function semanticChunkBlocks(opts: {
  blocks: SectionBlock[];
  embeddingModel: string;
  maxChars?: number;
  similarityThreshold?: number;
}): Promise<RagChunk[]> {
  const maxChars = opts.maxChars ?? 900;
  const similarityThreshold = opts.similarityThreshold ?? 0.78;

  const chunks: RagChunk[] = [];

  for (const block of opts.blocks) {
    const units = paragraphUnits(block.text);
    if (units.length === 0) continue;

    const unitEmbeddings: number[][] = [];
    const batchSize = 128;
    for (let i = 0; i < units.length; i += batchSize) {
      const batch = units.slice(i, i + batchSize);
      const vectors = await embedTexts({ model: opts.embeddingModel, input: batch });
      for (const v of vectors) unitEmbeddings.push(normalize(v));
    }

    const baseId = `${slugify(block.docTitle)}__${slugify(block.sectionTitle)}__sem`;

    let currentText = "";
    let currentCentroid: number[] | null = null;
    let centroidCount = 0;
    let part = 1;

    const flush = () => {
      const text = currentText.trim();
      if (!text) return;
      chunks.push({
        id: `${baseId}__${part}`,
        docTitle: block.docTitle,
        sectionTitle: `${block.sectionTitle} (semantic)`,
        text,
      });
      part += 1;
      currentText = "";
      currentCentroid = null;
      centroidCount = 0;
    };

    for (let i = 0; i < units.length; i++) {
      const unit = units[i];
      const vec = unitEmbeddings[i];

      if (!currentCentroid) {
        currentText = unit;
        currentCentroid = vec;
        centroidCount = 1;
        continue;
      }

      const sim = cosineSimilarity(currentCentroid, vec);
      const nextText = `${currentText}\n\n${unit}`;

      if (nextText.length > maxChars || sim < similarityThreshold) {
        flush();
        currentText = unit;
        currentCentroid = vec;
        centroidCount = 1;
        continue;
      }

      currentText = nextText;
      currentCentroid = normalize(meanVector(currentCentroid, vec, centroidCount));
      centroidCount += 1;
    }

    flush();
  }

  return chunks;
}

