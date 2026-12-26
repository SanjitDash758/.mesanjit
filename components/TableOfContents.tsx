"use client";
import { useEffect, useState } from "react";

export type TocItem = {
  id: string;
  label: string;
};

export default function TableOfContents({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState<string>(items[0]?.id ?? "");

  useEffect(() => {
    if (items.length === 0) return;

    const getElements = () =>
      items
        .map((it) => ({ id: it.id, el: document.getElementById(it.id) }))
        .filter((x): x is { id: string; el: HTMLElement } => x.el !== null);

    const update = () => {
      const elements = getElements();
      if (elements.length === 0) return;

      const triggerY = window.innerHeight * 0.28;
      let current = elements[0].id;
      for (const { id, el } of elements) {
        const top = el.getBoundingClientRect().top;
        if (top <= triggerY) current = id;
      }
      setActive(current);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items]);

  if (items.length === 0) return null;

  return (
    <nav
      aria-label="Table of contents"
      className="sticky top-24 overflow-hidden rounded-md border border-border bg-panel/70 backdrop-blur-sm"
    >
      <div className="flex items-center justify-between border-b border-border bg-bg/80 px-3.5 py-2 text-[10px] uppercase tracking-widest text-muted">
        <span>$ toc</span>
        <span className="tabular-nums">
          {String(items.length).padStart(2, "0")}
        </span>
      </div>

      <ul className="divide-y divide-border/40 py-1">
        {items.map((it, idx) => {
          const isActive = active === it.id;
          return (
            <li key={it.id} className="relative">
              {isActive && (
                <span
                  aria-hidden
                  className="absolute inset-y-0 left-0 w-[2px] bg-accent"
                />
              )}
              <a
                href={`#${it.id}`}
                aria-current={isActive ? "location" : undefined}
                className={`flex items-start gap-2 px-3.5 py-2 text-[11px] leading-snug transition-colors ${
                  isActive
                    ? "bg-accent/[0.06] text-accent"
                    : "text-muted hover:bg-bg/50 hover:text-fg"
                }`}
              >
                <span
                  className={`shrink-0 text-[10px] tabular-nums ${
                    isActive ? "text-accent" : "text-border"
                  }`}
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 break-words">{it.label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
