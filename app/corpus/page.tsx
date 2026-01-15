import { promises as fs } from "node:fs";
import path from "node:path";
import { CorpusViewer } from "@/modules/corpus/components/corpus-viewer";

export default async function CorpusPage() {
  const corpusPath = path.join(process.cwd(), "dev", "demo-corpus.md");
  const content = await fs.readFile(corpusPath, "utf8");

  return <CorpusViewer content={content} />;
}
