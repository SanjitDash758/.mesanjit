"use client";

import Image from "next/image";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Images } from "lucide-react";

export type CarouselItem = {
  src: string;
  alt: string;
  caption?: string;
};

export default function Carousel({ items }: { items: CarouselItem[] }) {
  const id = useId();
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const count = items?.length ?? 0;

  const scrollToSlide = useCallback(
    (index: number) => {
      const track = trackRef.current;
      if (!track || count === 0) return;
      const clamped = ((index % count) + count) % count;
      track.scrollTo({ left: clamped * track.clientWidth, behavior: "smooth" });
      setActive(clamped);
    },
    [count],
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track || count <= 1) return;

    const onScroll = () => {
      const w = track.clientWidth;
      if (w === 0) return;
      const next = Math.round(track.scrollLeft / w);
      setActive(Math.min(count - 1, Math.max(0, next)));
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    return () => track.removeEventListener("scroll", onScroll);
  }, [count]);

  if (!items || count === 0) return null;

  const current = items[active] ?? items[0];
  const caption = current?.caption;
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <figure
      className="not-prose my-10 overflow-hidden rounded-md border border-border bg-panel focus-within:border-accent/50"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          scrollToSlide(active - 1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          scrollToSlide(active + 1);
        }
      }}
      aria-label="Image carousel"
    >
      {/* Terminal header bar */}
      <div className="flex items-center justify-between gap-3 border-b border-border bg-bg/80 px-3.5 py-2 text-[10px] tracking-wider text-muted">
        <div className="flex min-w-0 items-center gap-2">
          <Images size={11} className="shrink-0 text-accent" />
          <span className="truncate uppercase">gallery // slide</span>
        </div>

        <div className="flex shrink-0 items-center gap-2 tabular-nums">
          <span className="text-fg/85">
            {pad(active + 1)} / {pad(count)}
          </span>
          {count > 1 && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous image"
                onClick={() => scrollToSlide(active - 1)}
                className="flex h-6 w-6 items-center justify-center rounded-sm border border-border bg-panel text-fg/75 transition-colors hover:border-accent/50 hover:text-accent"
              >
                <ChevronLeft size={12} />
              </button>
              <button
                type="button"
                aria-label="Next image"
                onClick={() => scrollToSlide(active + 1)}
                className="flex h-6 w-6 items-center justify-center rounded-sm border border-border bg-panel text-fg/75 transition-colors hover:border-accent/50 hover:text-accent"
              >
                <ChevronRight size={12} />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Track */}
      <div className="relative">
        <div
          id={id}
          ref={trackRef}
          className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((it, i) => (
            <div
              key={`${it.src}-${i}`}
              className="relative aspect-[16/9] w-full flex-none snap-center bg-bg"
            >
              <Image
                src={it.src}
                alt={it.alt}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 760px"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Footer: caption + slide segments */}
      {(caption || count > 1) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-bg/50 px-3.5 py-2.5 text-[11px]">
          <figcaption className="min-w-0 flex-1 text-muted">
            {caption ? (
              <span>
                <span className="mr-1.5 text-accent">&gt;</span>
                {caption}
              </span>
            ) : (
              <span className="truncate">{current.alt}</span>
            )}
          </figcaption>

          {count > 1 && (
            <div
              className="flex shrink-0 items-center gap-1"
              role="tablist"
              aria-label="Choose slide"
            >
              {items.map((_, i) => {
                const isActive = i === active;
                return (
                  <button
                    key={i}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Slide ${i + 1}`}
                    onClick={() => scrollToSlide(i)}
                    className={`h-1.5 transition-all ${
                      isActive
                        ? "w-5 bg-accent"
                        : "w-2 bg-border hover:bg-muted"
                    }`}
                  />
                );
              })}
            </div>
          )}
        </div>
      )}
    </figure>
  );
}
