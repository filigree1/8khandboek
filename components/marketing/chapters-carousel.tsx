"use client";

import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CHAPTERS, PHASE_LABEL } from "@/content/chapters";
import { cn } from "@/lib/utils";

export function ChaptersCarousel() {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    dragFree: true,
    align: "start",
    containScroll: "trimSnaps",
  });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  return (
    <div className="relative">
      <div className="flex items-end justify-between gap-4 mb-8 md:mb-12">
        <div className="hidden md:block flex-1" />
        <div className="flex gap-2 ml-auto">
          <button
            type="button"
            aria-label="Vorige hoofdstukken"
            onClick={() => emblaApi?.scrollPrev()}
            disabled={!canPrev}
            className={cn(
              "h-10 w-10 rounded-full border border-border flex items-center justify-center transition",
              canPrev
                ? "hover:bg-accent"
                : "opacity-30 cursor-not-allowed",
            )}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            aria-label="Volgende hoofdstukken"
            onClick={() => emblaApi?.scrollNext()}
            disabled={!canNext}
            className={cn(
              "h-10 w-10 rounded-full border border-border flex items-center justify-center transition",
              canNext
                ? "hover:bg-accent"
                : "opacity-30 cursor-not-allowed",
            )}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div ref={emblaRef} className="overflow-hidden -mx-6 md:mx-0">
        <div className="flex gap-4 md:gap-6 px-6 md:px-0">
          {CHAPTERS.map((chapter) => (
            <article
              key={chapter.id}
              className="shrink-0 w-[80vw] sm:w-[360px] md:w-[420px] rounded-2xl border border-border bg-card p-8 flex flex-col"
            >
              <div className="flex items-baseline justify-between">
                <span className="text-eyebrow text-muted-foreground">
                  Hoofdstuk {chapter.number}
                </span>
                <span className="text-xs text-muted-foreground">
                  {PHASE_LABEL[chapter.phase]}
                </span>
              </div>
              <h3 className="mt-6 text-2xl font-semibold tracking-display">
                {chapter.title}
              </h3>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                {chapter.description}
              </p>
              {chapter.has_tool && (
                <div className="mt-auto pt-6 text-xs uppercase tracking-wider text-primary">
                  Met interactieve tool
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
