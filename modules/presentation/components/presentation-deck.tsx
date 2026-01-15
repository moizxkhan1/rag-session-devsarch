"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Maximize, Minimize } from "lucide-react";
import type { Slide } from "../types/presentation";
import { SlideRenderer } from "./slide-components";

interface PresentationDeckProps {
  slides: Slide[];
  title: string;
  references: Record<string, string>;
}

export function PresentationDeck({
  slides,
  title,
  references,
}: PresentationDeckProps) {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const goToSlide = useCallback(
    (index: number) => {
      if (index < 0 || index >= slides.length) return;
      setDirection(index > currentSlideIndex ? 1 : -1);
      setCurrentSlideIndex(index);
    },
    [currentSlideIndex, slides.length]
  );

  const goToNext = useCallback(() => {
    if (currentSlideIndex < slides.length - 1) {
      goToSlide(currentSlideIndex + 1);
    }
  }, [currentSlideIndex, goToSlide, slides.length]);

  const goToPrevious = useCallback(() => {
    if (currentSlideIndex > 0) {
      goToSlide(currentSlideIndex - 1);
    }
  }, [currentSlideIndex, goToSlide]);

  // Fullscreen logic
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      switch (e.key) {
        case "ArrowRight":
        case "PageDown":
        case " ":
          e.preventDefault();
          goToNext();
          break;
        case "ArrowLeft":
        case "PageUp":
          e.preventDefault();
          goToPrevious();
          break;
        case "f":
          e.preventDefault();
          toggleFullscreen();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goToNext, goToPrevious]);

  const currentSlide = slides[currentSlideIndex];

  return (
    <div
      ref={containerRef}
      className="relative flex flex-col h-screen w-full bg-[#050505] text-white overflow-hidden font-sans select-none"
    >
      {/* Background Ambience */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-900/10 blur-[150px] rounded-full" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-purple-900/10 blur-[150px] rounded-full" />
      </div>

      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-50 flex items-center justify-between px-10 py-10 pointer-events-none">
        <div className="flex items-center gap-4 pointer-events-auto">
          <div className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg backdrop-blur-md text-[10px] tracking-[0.2em] uppercase font-bold text-zinc-400">
            {title}
          </div>
        </div>
        <div className="pointer-events-auto">
          <button 
            onClick={toggleFullscreen}
            className="p-2.5 rounded-lg bg-white/5 border border-white/10 text-zinc-500 hover:text-white transition-colors backdrop-blur-md"
          >
            {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
          </button>
        </div>
      </header>

      {/* Center Slide Stage */}
      <main className="flex-1 flex items-center justify-center relative px-10 mt-20">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={currentSlideIndex}
            custom={direction}
            initial={{ opacity: 0, x: direction * 100 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -100 }}
            transition={{ type: "spring", stiffness: 200, damping: 25 }}
            className="w-full max-w-6xl h-[75vh] flex flex-col items-center justify-center"
          >
            <div className="w-full h-full overflow-y-auto pr-4 scrollbar-hide">
              <SlideRenderer markdown={currentSlide.markdown} index={currentSlideIndex} references={references} />
            </div>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer Controls */}
      <footer className="h-24 px-10 flex items-center justify-between relative z-50 bg-black/40 backdrop-blur-2xl border-t border-white/5">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <button
              onClick={goToPrevious}
              disabled={currentSlideIndex === 0}
              className="p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-400 hover:text-white disabled:opacity-20 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft size={24} />
            </button>
            <button
              onClick={goToNext}
              disabled={currentSlideIndex === slides.length - 1}
              className="p-3.5 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-400 hover:text-white disabled:opacity-20 disabled:cursor-not-allowed transition-all"
            >
              <ChevronRight size={24} />
            </button>
          </div>
          
          <div className="h-8 w-[1px] bg-white/10 mx-2" />

          <div className="text-xs font-mono tracking-[0.3em] text-zinc-500">
            <span className="text-white font-black">{String(currentSlideIndex + 1).padStart(2, '0')}</span>
            <span className="mx-3 opacity-20">/</span>
            <span>{String(slides.length).padStart(2, '0')}</span>
          </div>
        </div>

        <div className="flex-1 max-w-md px-16">
          <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-gradient-to-r from-blue-600 via-blue-400 to-purple-600 shadow-[0_0_20px_rgba(37,99,235,0.4)]"
              initial={false}
              animate={{ width: `${((currentSlideIndex + 1) / slides.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="hidden md:flex items-center gap-4 text-[9px] uppercase tracking-[0.3em] font-black text-zinc-600">
          <span className="px-2.5 py-1.5 rounded-md bg-white/5 border border-white/10">Space</span>
          <span className="opacity-50">Next Slide</span>
        </div>
      </footer>

      <style jsx global>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;  /* IE and Edge */
          scrollbar-width: none;  /* Firefox */
        }
      `}</style>
    </div>
  );
}
