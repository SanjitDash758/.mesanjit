import Image from "next/image";
import React from "react";
import { Terminal, Image as ImageIcon, Info } from "lucide-react";
import { slugify } from "@/lib/slug";
import Carousel from "./Carousel";

function extractText(node: React.ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return "";
}

function getFileLabel(src: string): string {
  const parts = src.split("/");
  return parts[parts.length - 1] || "media";
}

/* ------------------------------------------------------------------ */
/* <Lead> — terminal abstract block with left accent rail             */
/* ------------------------------------------------------------------ */
export function Lead({ children }: { children: React.ReactNode }) {
  return (
    <div className="not-prose my-8 rounded-md border border-border border-l-2 border-l-accent bg-panel/80 px-5 py-4">
      <div className="mb-2 text-[10px] uppercase tracking-widest text-accent">
        {"// lead"}
      </div>
      <p className="text-sm font-medium leading-relaxed text-fg md:text-base">
        {children}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* <Pillar> — structured numbered section with terminal header rail   */
/* ------------------------------------------------------------------ */
export function Pillar({
  n,
  title,
  children,
}: {
  n: number | string;
  title: string;
  children: React.ReactNode;
}) {
  const id = `pillar-${String(n)}`;
  const padded = String(n).padStart(2, "0");

  return (
    <section className="not-prose mt-14 scroll-mt-24">
      <div className="mb-5 flex items-center gap-3">
        <span
          aria-hidden
          className="inline-flex shrink-0 items-center justify-center rounded-sm border border-accent/40 bg-accent/10 px-2 py-0.5 text-xs font-semibold text-accent tabular-nums"
        >
          [{padded}]
        </span>
        <h2
          id={id}
          className="scroll-mt-24 text-lg font-semibold tracking-tight text-fg md:text-xl"
        >
          {title}
        </h2>
        <span aria-hidden className="hidden h-px flex-1 bg-border sm:block" />
      </div>

      <div className="space-y-4 border-l border-border/70 pl-4 text-sm leading-[1.85] text-fg/80 md:pl-5 [&>p]:text-fg/80 [&>ul]:list-disc [&>ul]:space-y-2 [&>ul]:pl-5 [&>ul>li::marker]:text-accent [&>ol]:list-decimal [&>ol]:space-y-2 [&>ol]:pl-5 [&>ol>li::marker]:text-accent [&_strong]:font-semibold [&_strong]:text-fg [&_a]:text-accent [&_a]:underline [&_a]:decoration-accent/40 [&_a]:underline-offset-4 hover:[&_a]:decoration-accent">
        {children}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* <StatCallout> — sharp terminal telemetry metric grid               */
/* ------------------------------------------------------------------ */
export type Stat = { label: string; value: string };

export function StatCallout({
  items,
  children,
}: {
  items?: Stat[];
  children?: React.ReactNode;
}) {
  if (items && items.length > 0) {
    return (
      <div className="not-prose my-10 overflow-hidden rounded-md border border-border bg-panel">
        <div className="flex items-center justify-between border-b border-border bg-bg/80 px-4 py-2 text-[10px] uppercase tracking-widest text-muted">
          <span>telemetry // summary</span>
          <span className="tabular-nums">{items.length} metrics</span>
        </div>
        <div className="grid divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-3">
          {items.map((s, idx) => (
            <div
              key={s.label}
              className="flex flex-col justify-between p-4 md:p-5"
            >
              <div className="text-[10px] uppercase tracking-widest text-muted tabular-nums">
                metric_{String(idx + 1).padStart(2, "0")}
              </div>
              <div className="mt-2.5 text-2xl font-bold leading-none text-accent tabular-nums md:text-3xl">
                {s.value}
              </div>
              <div className="mt-2.5 text-[11px] leading-relaxed text-fg/70">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="not-prose my-8 rounded-md border border-border border-l-2 border-l-accent bg-panel p-5 text-sm leading-relaxed text-fg/85">
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* <Figure> — framed terminal media viewport + caption bar            */
/* ------------------------------------------------------------------ */
export function Figure({
  src,
  alt,
  caption,
  width,
  height,
}: {
  src: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
}) {
  const filename = getFileLabel(src);

  return (
    <figure className="not-prose my-10 overflow-hidden rounded-md border border-border bg-panel">
      <div className="flex items-center justify-between gap-2 border-b border-border bg-bg/80 px-3.5 py-2 text-[10px] tracking-wider text-muted">
        <div className="flex min-w-0 items-center gap-2">
          <ImageIcon size={11} className="shrink-0 text-accent" />
          <span className="truncate">{filename}</span>
        </div>
        <span className="shrink-0 uppercase">fig</span>
      </div>

      <div className="bg-bg">
        {width && height ? (
          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            className="h-auto w-full"
            sizes="(max-width: 768px) 100vw, 760px"
          />
        ) : (
          <div className="relative aspect-[16/9] w-full">
            <Image
              src={src}
              alt={alt}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 760px"
            />
          </div>
        )}
      </div>

      {caption && (
        <figcaption className="border-t border-border bg-bg/50 px-3.5 py-2.5 text-[11px] leading-relaxed text-muted">
          <span className="mr-1.5 text-accent">&gt;</span>
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/* ------------------------------------------------------------------ */
/* <Callout> — sharp bordered terminal note block                     */
/* ------------------------------------------------------------------ */
export function Callout({
  title,
  children,
}: {
  title?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="not-prose my-10 overflow-hidden rounded-md border border-border border-l-2 border-l-accent bg-panel">
      <div className="flex items-center gap-2 border-b border-border bg-bg/70 px-4 py-2 text-[10px] uppercase tracking-widest text-accent">
        <Info size={11} className="shrink-0" />
        <span>{title ? title : "note"}</span>
      </div>
      <div className="px-4 py-4 text-xs leading-[1.85] text-fg/80 md:px-5 md:text-sm [&>ol]:list-decimal [&>ol]:space-y-1.5 [&>ol]:pl-5 [&>p]:mb-3 [&>p:last-child]:mb-0 [&>ul]:list-disc [&>ul]:space-y-1.5 [&>ul]:pl-5">
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* <Acknowledgements> — EOF trailing muted panel                      */
/* ------------------------------------------------------------------ */
export function Acknowledgements({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <section className="not-prose mt-16 overflow-hidden rounded-md border border-border bg-panel/60">
      <div className="flex items-center justify-between border-b border-border bg-bg/70 px-4 py-2 text-[10px] uppercase tracking-widest text-muted">
        <span># acknowledgements</span>
        <span>eof</span>
      </div>
      <div className="px-4 py-4 text-xs leading-relaxed text-fg/70 md:px-5 md:text-sm [&>p]:mb-2 [&>p:last-child]:mb-0">
        {children}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* <Diagram> — framed ASCII diagram block with chrome bar             */
/* ------------------------------------------------------------------ */
export function Diagram({
  children,
  title,
}: {
  children: React.ReactNode;
  title?: string;
}) {
  return (
    <div className="not-prose my-8 overflow-hidden rounded-md border border-border bg-panel">
      <div className="flex items-center justify-between border-b border-border bg-bg/80 px-3.5 py-2 text-[10px] tracking-wider text-muted">
        <div className="flex items-center gap-2">
          <Terminal size={11} className="text-accent" />
          <span>{title ?? "diagram.txt"}</span>
        </div>
        <span className="uppercase">ascii</span>
      </div>
      <div className="overflow-x-auto p-4 md:p-5">
        <pre className="whitespace-pre font-mono text-xs leading-relaxed text-accent/90 md:text-[13px]">
          {children}
        </pre>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Markdown element overrides — keeps raw MDX posts sharp & anchored  */
/* ------------------------------------------------------------------ */
function Heading2({
  children,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  const id = slugify(extractText(children));
  return (
    <h2
      id={id}
      className="group mt-14 scroll-mt-24 flex items-baseline gap-2.5 border-t border-border pt-8 text-lg font-semibold tracking-tight text-fg md:text-xl"
      {...props}
    >
      <a
        href={`#${id}`}
        aria-label="Link to section"
        className="shrink-0 text-accent/70 no-underline transition-colors hover:text-accent"
      >
        ##
      </a>
      <span>{children}</span>
    </h2>
  );
}

function Heading3({
  children,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  const id = slugify(extractText(children));
  return (
    <h3
      id={id}
      className="mt-10 scroll-mt-24 flex items-baseline gap-2 text-base font-semibold tracking-tight text-fg"
      {...props}
    >
      <span aria-hidden className="shrink-0 text-xs text-accent/60">
        ###
      </span>
      <span>{children}</span>
    </h3>
  );
}

function Pre({ children, ...props }: React.HTMLAttributes<HTMLPreElement>) {
  return (
    <div className="not-prose my-8 overflow-hidden rounded-md border border-border bg-panel">
      <div className="flex items-center justify-between border-b border-border bg-bg/80 px-3.5 py-1.5 text-[10px] uppercase tracking-widest text-muted">
        <span>snippet</span>
        <span>code</span>
      </div>
      <pre
        className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-fg/90 [&_code]:border-0 [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-inherit"
        {...props}
      >
        {children}
      </pre>
    </div>
  );
}

function InlineCode({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLElement>) {
  // Fenced code blocks receive a language class; let <Pre> handle their styling.
  if (className?.includes("language-")) {
    return (
      <code className={className} {...props}>
        {children}
      </code>
    );
  }
  return (
    <code
      className="rounded-sm border border-border bg-panel px-1.5 py-0.5 font-mono text-[0.85em] text-accent"
      {...props}
    >
      {children}
    </code>
  );
}

function Blockquote({
  children,
  ...props
}: React.BlockquoteHTMLAttributes<HTMLQuoteElement>) {
  return (
    <blockquote
      className="my-8 rounded-r-md border-y border-r border-border border-l-2 border-l-accent bg-panel/60 px-5 py-3.5 text-sm italic text-fg/80 [&>p]:my-2"
      {...props}
    >
      {children}
    </blockquote>
  );
}

/* ------------------------------------------------------------------ */
/* <DataTable> — sharp terminal key/value or comparison table         */
/* ------------------------------------------------------------------ */
export function DataTable({
  headers = [],
  rows = [],
  title,
}: {
  headers?: string[];
  rows?: string[][];
  title?: string;
}) {
  if (rows.length === 0) return null;

  return (
    <div className="not-prose my-8 overflow-hidden rounded-md border border-border bg-panel">
      <div className="flex items-center justify-between border-b border-border bg-bg/80 px-4 py-2 text-[10px] tracking-wider text-muted">
        <span>{title ?? "table.tsv"}</span>
        <span className="tabular-nums">{rows.length} rows</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs md:text-[13px]">
          {headers.length > 0 && (
            <thead>
              <tr className="border-b border-border bg-bg/40 text-[10px] uppercase tracking-widest text-muted">
                {headers.map((h) => (
                  <th key={h} className="px-4 py-2.5 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody className="divide-y divide-border/70">
            {rows.map((row, i) => (
              <tr
                key={i}
                className="transition-colors hover:bg-accent/[0.03]"
              >
                {row.map((cell, j) => (
                  <td
                    key={j}
                    className={`px-4 py-3 ${
                      j === 0 ? "font-medium text-accent" : "text-fg/80"
                    }`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Component map handed to <MDXRemote components={...} />             */
/* ------------------------------------------------------------------ */
export const mdxComponents = {
  // Custom editorial MDX components
  Lead,
  Pillar,
  StatCallout,
  Figure,
  Carousel,
  Callout,
  Acknowledgements,
  Diagram,
  DataTable,

  // Styled standard markdown elements
  h2: Heading2,
  h3: Heading3,
  pre: Pre,
  code: InlineCode,
  blockquote: Blockquote,
};
