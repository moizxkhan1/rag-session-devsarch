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

export async function loadRagDemoChunks(): Promise<RagChunk[]> {
  const raw = await fs.readFile(CORPUS_PATH, "utf8");

  const docs = splitByHeading(raw, /^##\s+DOC:\s+(.+?)\s*$/);
  const allChunks: RagChunk[] = [];

  for (const doc of docs) {
    const sections = splitByHeading(doc.body, /^###\s+(.+?)\s*$/);
    if (sections.length === 0) {
      sections.push({ title: "Untitled", body: doc.body });
    }

    for (const section of sections) {
      const baseId = `${slugify(doc.title)}__${slugify(section.title)}`;
      const parts = paragraphChunks(section.body, 900);
      for (let i = 0; i < parts.length; i++) {
        const id = `${baseId}__${i + 1}`;
        allChunks.push({
          id,
          docTitle: doc.title,
          sectionTitle: section.title,
          text: parts[i],
        });
      }
    }
  }

  return allChunks;
}

