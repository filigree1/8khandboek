"use client";

import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CHAPTERS, PHASE_LABEL } from "@/content/chapters";
import { cn } from "@/lib/utils";

type Variant = "outline" | "cream" | "charcoal";

function variantClasses(v: Variant) {
  switch (v) {
    case "outline":
      return {
        wrap: "bg-transparent text-[#F5EDE3] border border-[#C2410C]/40 hover:border-[#E8946A]/70",
        sub: "text-[#F5EDE3]/55",
        phase: "text-[#F5EDE3]/55",
        body: "text-[#F5EDE3]/70",
        accent: "text-[#E8946A]",
      };
    case "cream":
      return {
        wrap: "bg-[#F5EDE3] text-[#1A1A1F] border border-transparent",
        sub: "text-[#1A1A1F]/55",
        phase: "text-[#1A1A1F]/55",
        body: "text-[#1A1A1F]/70",
        accent: "text-[#C2410C]",
      };
    case "charcoal":
      return {
        wrap: "bg-[#2A2A30] text-[#F5EDE3] border border-white/10",
        sub: "text-[#F5EDE3]/55",
        phase: "text-[#F5EDE3]/55",
        body: "text-[#F5EDE3]/70",
        accent: "text-[#E8946A]",
      };
  }
}

const VARIANTS: Variant[] = ["outline", "cream", "charcoal"];

export function ChaptersCarousel() {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    dragFree: true,
    align: "start",
    containScroll: "trimSnaps",
  });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [progress, setProgress] = useState(0);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  const onScroll = useCallback(() => {
    if (!emblaApi) return;
    const p = Math.max(0, Math.min(1, emblaApi.scrollProgress()));
    setProgress(p);
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    onScroll();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    emblaApi.on("scroll", onScroll);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
      emblaApi.off("scroll", onScroll);
    };
  }, [emblaApi, onSelect, onScroll]);

  return (
    <div className="relative">
      <div className="flex items-end justify-end gap-2 mb-8 md:mb-12">
        <button
          type="button"
          aria-label="Vorige hoofdstukken"
          onClick={() => emblaApi?.scrollPrev()}
          disabled={!canPrev}
          className={cn(
            "h-12 w-12 rounded-full border border-white/15 text-white/80 flex items-center justify-center transition",
            canPrev
              ? "hover:bg-white/10 hover:border-[#E8946A]/60 hover:text-[#E8946A]"
              : "opacity-30 cursor-not-allowed",
          )}
        >
          <ChevronLeft size={20} />
        </button>
        <button
          type="button"
          aria-label="Volgende hoofdstukken"
          onClick={() => emblaApi?.scrollNext()}
          disabled={!canNext}
          className={cn(
            "h-12 w-12 rounded-full border border-white/15 text-white/80 flex items-center justify-center transition",
            canNext
              ? "hover:bg-white/10 hover:border-[#E8946A]/60 hover:text-[#E8946A]"
              : "opacity-30 cursor-not-allowed",
          )}
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <div ref={emblaRef} className="overflow-hidden -mx-6 md:mx-0">
        <div className="flex gap-4 md:gap-6 px-6 md:px-0">
          {CHAPTERS.map((chapter, i) => {
            const v = VARIANTS[i % VARIANTS.length];
            const c = variantClasses(v);
            return (
              <article
                key={chapter.id}
                className={cn(
                  "group relative shrink-0 w-[80vw] sm:w-[360px] md:w-[420px] rounded-3xl p-8 md:p-10 flex flex-col transition-colors",
                  c.wrap,
                )}
                style={{ minHeight: 280 }}
              >
                <div className="flex items-baseline justify-between">
                  <span className={cn("text-eyebrow", c.sub)}>
                    Hoofdstuk {chapter.number}
                  </span>
                  <span className={cn("text-xs uppercase tracking-widest", c.phase)}>
                    {PHASE_LABEL[chapter.phase]}
                  </span>
                </div>
                <h3 className="mt-8 text-2xl md:text-[1.6rem] font-semibold tracking-tight leading-snug">
                  {chapter.title}
                </h3>
                <p className={cn("mt-4 text-base leading-relaxed", c.body)}>
                  {chapter.description}
                </p>
                <div className={cn("mt-auto pt-8 text-xs uppercase tracking-widest font-medium", c.accent)}>
                  {chapter.has_tool ? "Met interactieve tool" : "Met reflectie-formulier"}
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-10 h-px w-full bg-white/10 overflow-hidden">
        <div
          className="h-full bg-[#E8946A] transition-[width] duration-150"
          style={{ width: `${Math.max(8, progress * 100)}%` }}
        />
      </div>
    </div>
  );
}
