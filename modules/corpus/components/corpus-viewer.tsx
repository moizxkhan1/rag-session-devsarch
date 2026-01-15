"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { ChevronRight, FileText, Hash, Link as LinkIcon } from "lucide-react";
import Link from "next/link";
import "katex/dist/katex.min.css";

interface CorpusViewerProps {
  content: string;
}

export function CorpusViewer({ content }: CorpusViewerProps) {
  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 selection:bg-blue-500/30">
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-900/5 blur-[150px] rounded-full" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-purple-900/5 blur-[150px] rounded-full" />
      </div>

      <div className="relative mx-auto flex w-full max-w-5xl flex-col gap-8 px-6 py-12">
        <header className="flex flex-col gap-4 border-b border-white/5 pb-8">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
                <FileText size={20} />
              </div>
              <div>
                <h1 className="text-2xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-white via-zinc-200 to-zinc-500">
                  Demo Corpus
                </h1>
                <p className="text-xs font-bold uppercase tracking-widest text-zinc-500">
                  Raw Documentation Source
                </p>
              </div>
            </div>
            <Link
              className="text-xs font-bold uppercase tracking-widest text-zinc-500 hover:text-white transition-colors px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 backdrop-blur-md"
              href="/demo"
            >
              Back to Demo
            </Link>
          </div>
        </header>

        <main className="corpus-content">
          <ReactMarkdown
            remarkPlugins={[remarkGfm, remarkMath]}
            rehypePlugins={[rehypeKatex]}
            components={{
              h1: ({ children }) => (
                <h1 className="text-4xl font-black mb-8 mt-12 text-white tracking-tight border-b border-white/10 pb-4">
                  {children}
                </h1>
              ),
              h2: ({ children }) => (
                <h2 className="text-2xl font-bold mb-6 mt-16 text-white tracking-tight flex items-center gap-3 group">
                  <span className="text-blue-500/50 group-hover:text-blue-500 transition-colors">
                    <Hash size={20} />
                  </span>
                  {children}
                </h2>
              ),
              h3: ({ children }) => (
                <h3 className="text-lg font-black mb-4 mt-8 text-blue-400 uppercase tracking-widest flex items-center gap-2">
                  <ChevronRight size={16} />
                  {children}
                </h3>
              ),
              p: ({ children }) => (
                <p className="text-base leading-relaxed mb-6 text-zinc-400 font-medium max-w-3xl">
                  {children}
                </p>
              ),
              ul: ({ children }) => (
                <ul className="mb-8 space-y-3 text-base text-zinc-400 font-medium list-none max-w-3xl">
                  {children}
                </ul>
              ),
              li: ({ children }) => (
                <li className="relative pl-6 before:content-[''] before:absolute before:left-0 before:top-[0.6em] before:w-1.5 before:h-1.5 before:bg-blue-600/50 before:rounded-full">
                  {children}
                </li>
              ),
              code: ({ className, children }) => {
                const isInline = !className;
                return isInline ? (
                  <code className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-blue-300 text-sm font-mono">
                    {children}
                  </code>
                ) : (
                  <div className="my-6 rounded-xl border border-white/10 bg-black/40 p-4 font-mono text-sm overflow-x-auto text-zinc-300 shadow-2xl">
                    <pre>
                      <code>{children}</code>
                    </pre>
                  </div>
                );
              },
              hr: () => (
                <hr className="my-12 border-t border-white/5" />
              ),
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
              th: ({ children }) => <th className="px-6 py-4 font-black">{children}</th>,
              td: ({ children }) => (
                <td className="px-6 py-4 text-sm text-zinc-300 border-b border-white/5 last:border-b-0">
                  {children}
                </td>
              ),
              tr: ({ children }) => (
                <tr className="hover:bg-white/5 transition-colors">{children}</tr>
              ),
              blockquote: ({ children }) => (
                <blockquote className="border-l-2 border-blue-500/30 pl-6 my-8 italic text-zinc-400">
                  {children}
                </blockquote>
              ),
            }}
          >
            {content}
          </ReactMarkdown>
        </main>

        <footer className="mt-16 pt-8 border-t border-white/5 text-[10px] font-black uppercase tracking-[0.3em] text-zinc-600 text-center">
          End of Corpus Document
        </footer>
      </div>
    </div>
  );
}
