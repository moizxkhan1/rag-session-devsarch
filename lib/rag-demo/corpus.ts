import { promises as fs } from "node:fs";
import path from "node:path";
import { RagChunk } from "./types";

const CORPUS_PATH = path.join(process.cwd(), "dev", "demo-corpus.md");

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}

function splitByHeading(markdown: string, heading: RegExp) {
  const lines = markdown.split(/\r?\n/);
  const blocks: Array<{ title: string; body: string }> = [];

  let currentTitle = "";
  let currentBody: string[] = [];

  for (const line of lines) {
    const match = line.match(heading);
    if (match) {
      if (currentTitle) {
        blocks.push({ title: currentTitle.trim(), body: currentBody.join("\n").trim() });
      }
      currentTitle = match[1] ?? "";
      currentBody = [];
      continue;
    }
    if (currentTitle) currentBody.push(line);
  }

  if (currentTitle) {
    blocks.push({ title: currentTitle.trim(), body: currentBody.join("\n").trim() });
  }

  return blocks;
}

function paragraphChunks(text: string, maxChars: number) {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = "";
  for (const p of paragraphs) {
    const next = current ? `${current}\n\n${p}` : p;
    if (next.length <= maxChars) {
      current = next;
      continue;
    }
    if (current) chunks.push(current);
    if (p.length <= maxChars) {
      current = p;
    } else {
      for (let i = 0; i < p.length; i += maxChars) {
        chunks.push(p.slice(i, i + maxChars));
      }
      current = "";
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export type SectionBlock = { docTitle: string; sectionTitle: string; text: string };

export async function loadRagDemoCorpusMarkdown(): Promise<string> {
  return fs.readFile(CORPUS_PATH, "utf8");
}

export function parseSectionBlocks(markdown: string): SectionBlock[] {
  const docs = splitByHeading(markdown, /^##\s+DOC:\s+(.+?)\s*$/);
  const blocks: SectionBlock[] = [];

  for (const doc of docs) {
    const sections = splitByHeading(doc.body, /^###\s+(.+?)\s*$/);
    if (sections.length === 0) {
      blocks.push({ docTitle: doc.title, sectionTitle: "Untitled", text: doc.body.trim() });
      continue;
    }
    for (const section of sections) {
      blocks.push({ docTitle: doc.title, sectionTitle: section.title, text: section.body.trim() });
    }
  }

  return blocks;
}

export function sectionChunkBlocks(blocks: SectionBlock[]): RagChunk[] {
  const allChunks: RagChunk[] = [];
  for (const block of blocks) {
    const baseId = `${slugify(block.docTitle)}__${slugify(block.sectionTitle)}`;
    const parts = paragraphChunks(block.text, 900);
    for (let i = 0; i < parts.length; i++) {
      allChunks.push({
        id: `${baseId}__${i + 1}`,
        docTitle: block.docTitle,
        sectionTitle: block.sectionTitle,
        text: parts[i],
      });
    }
  }
  return allChunks;
}
