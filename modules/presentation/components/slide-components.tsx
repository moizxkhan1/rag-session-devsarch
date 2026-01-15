"use client";

import { motion } from "framer-motion";
import { SlideMarkdown } from "./slide-markdown";

interface BaseSlideProps {
  markdown: string;
  index: number;
  references: Record<string, string>;
}

/**
 * Standard slide that renders markdown with an entry animation
 */
export function DefaultSlide({ markdown, references }: BaseSlideProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="w-full max-w-5xl"
    >
      <SlideMarkdown markdown={markdown} references={references} />
    </motion.div>
  );
}

/**
 * Intro/Title slide with specialized styling
 */
export function IntroSlide({ markdown }: BaseSlideProps) {
  // Extract parts from the intro slide markdown
  const lines = markdown.split('\n').filter(l => l.trim());
  const title = lines[0]?.replace(/^#\s+/, '') || "";
  const event = lines[1]?.replace(/^###\s+/, '') || "";

  return (
    <div className="flex flex-col items-center justify-center text-center space-y-8 md:space-y-12 py-10">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, type: "spring" }}
        className="max-w-4xl"
      >
        <h1 className="text-5xl md:text-8xl font-black bg-clip-text text-transparent bg-gradient-to-br from-white via-zinc-200 to-zinc-500 tracking-tight leading-[1.1]">
          {title}
        </h1>
      </motion.div>

      <div className="space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          <h3 className="text-lg md:text-xl font-medium text-zinc-500 uppercase tracking-[0.4em]">
            {event}
          </h3>
        </motion.div>
      </div>

      <motion.div
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ delay: 0.8, duration: 1 }}
        className="w-24 h-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full"
      />
    </div>
  );
}

/**
 * Slide component that chooses which specialized component to render
 */
export function SlideRenderer({ markdown, index, references }: BaseSlideProps) {
  if (index === 0) return <IntroSlide markdown={markdown} index={index} references={references} />;
  
  return <DefaultSlide markdown={markdown} index={index} references={references} />;
}
