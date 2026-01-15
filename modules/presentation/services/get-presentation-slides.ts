import { readFile } from "fs/promises";
import { join } from "path";
import type { PresentationData } from "../types/presentation";

export async function getPresentationSlides(): Promise<PresentationData> {
  const filePath = join(process.cwd(), "dev", "presentation.md");
  let content = await readFile(filePath, "utf-8");

  // Strip HTML comments
  content = content.replace(/<!--[\s\S]*?-->/g, "");

  // Split by slide separator (---) handling various line endings and optional whitespace
  const slideSections = content
    .split(/\r?\n\s*---\s*\r?\n/)
    .map((section) => section.trim())
    .filter((section) => section.length > 0);

  const slides = slideSections.map((markdown, index) => {
    // Extract title from first heading (# or ##)
    const titleMatch = markdown.match(/^#+\s+(.+)$/m);
    const title = titleMatch ? titleMatch[1].trim() : `Slide ${index + 1}`;

    // Generate ID from title
    const id = `slide-${index + 1}`;

    return {
      id,
      title,
      markdown,
      slideNumber: index + 1,
      totalSlides: slideSections.length,
    };
  });

  // Extract main title from first slide
  const mainTitleMatch = content.match(/^#\s+(.+)$/m);
  const title = mainTitleMatch ? mainTitleMatch[1].trim() : "Presentation";

  // Extract references from the last section
  const lastSection = slideSections[slideSections.length - 1] || "";
  const references: Record<string, string> = {};
  if (lastSection.includes("## References")) {
    const refLines = lastSection.split("\n");
    for (const line of refLines) {
      const match = line.match(/^\[(\d+)\]\s+(.+)$/);
      if (match) {
        references[match[1]] = match[2].trim();
      }
    }
  }

  return {
    slides,
    title,
    references,
  };
}
