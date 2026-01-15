"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

interface SlideMarkdownProps {
  markdown: string;
  references?: Record<string, string>;
}

export function SlideMarkdown({ markdown, references }: SlideMarkdownProps) {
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
          a: ({ href, children }) => {
            const resolvedHref = href?.startsWith("ref:") ? references?.[href.slice(4)] ?? href : href;
            return (
              <a
                href={resolvedHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-blue-300 underline underline-offset-4"
              >
                {children}
              </a>
            );
          },
          strong: ({ children }) => (
            <strong className="font-black text-white">{children}</strong>
          ),
          table: ({ children }) => (
            <div className="w-full overflow-x-auto my-8 rounded-xl border border-white/10 bg-white/5 backdrop-blur-md">
              <table className="w-full text-left border-collapse">
                {children}
              </table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="bg-white/10 text-zinc-400 uppercase text-[10px] font-black tracking-widest border-b border-white/10">
              {children}
            </thead>
          ),
          th: ({ children }) => (
            <th className="px-6 py-4 font-black">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-6 py-4 text-sm text-zinc-300 border-b border-white/5 last:border-b-0">
              {children}
            </td>
          ),
          tr: ({ children }) => (
            <tr className="hover:bg-white/5 transition-colors">
              {children}
            </tr>
          ),
        }}
      >
        {markdown}
      </ReactMarkdown>
    </div>
  );
}
