"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

interface SlideMarkdownProps {
  markdown: string;
}

export function SlideMarkdown({ markdown }: SlideMarkdownProps) {
  return (
    <div className="w-full max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-6xl md:text-8xl font-black mb-12 bg-clip-text text-transparent bg-gradient-to-br from-white via-zinc-200 to-zinc-500 tracking-tight leading-none text-center w-full">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-4xl md:text-5xl font-bold mb-8 text-white tracking-tight leading-tight border-b border-blue-500/30 pb-4 inline-block w-full text-left">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-xl md:text-2xl font-semibold mb-6 text-blue-400 uppercase tracking-widest text-left">
              {children}
            </h3>
          ),
          p: ({ children }) => (
            <p className="text-lg md:text-2xl leading-relaxed mb-8 text-zinc-300 font-medium text-left">
              {children}
            </p>
          ),
          ul: ({ children }) => (
            <ul className="mb-8 space-y-6 text-lg md:text-2xl text-zinc-300 font-medium list-none text-left">
              {children}
            </ul>
          ),
          li: ({ children }) => (
            <li className="relative pl-10 before:content-[''] before:absolute before:left-0 before:top-[0.6em] before:w-3 before:h-3 before:bg-blue-600 before:rounded-full text-left">
              {children}
            </li>
          ),
          strong: ({ children }) => (
            <strong className="font-black text-white">{children}</strong>
          ),
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
