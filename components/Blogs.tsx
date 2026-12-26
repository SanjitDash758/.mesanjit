"use client";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, FileText } from "lucide-react";
import type { PostMeta } from "@/lib/writing";

const MotionLink = motion.create(Link);

const sourceStyles: Record<PostMeta["source"], string> = {
  Substack: "border-accent/40 text-accent bg-accent/10",
  "Substack Note": "border-amber/40 text-amber bg-amber/10",
  LinkedIn: "border-border text-fg/75 bg-bg",
};

function formatIndex(n: number) {
  return String(n).padStart(2, "0");
}

export default function Blogs({ posts }: { posts: PostMeta[] }) {
  if (posts.length === 0) return null;
  const [featured, ...rest] = posts;

  return (
    <section id="writing" className="mx-auto max-w-6xl px-6 py-24">
      {/* Section heading */}
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs text-muted">
            <span className="text-accent">$</span>
            <span>ls -lh writing/</span>
          </div>
          <h2 className="mt-3 text-2xl font-semibold tracking-tight md:text-3xl">
            Notes on systems and agents.
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-fg/70">
            Writing about backend systems, agent architecture, and how teams
            actually build with AI.
          </p>
        </div>

        <div className="flex items-center gap-4 text-[11px] tabular-nums">
          <span className="border border-border bg-panel px-2.5 py-1 text-muted">
            total {formatIndex(posts.length)}
          </span>
          <Link
            href="/writing"
            className="inline-flex items-center gap-1.5 border border-accent/40 bg-accent/10 px-3 py-1 text-accent transition-colors hover:bg-accent hover:text-bg"
          >
            <span>cd writing/</span>
            <ArrowUpRight size={12} />
          </Link>
        </div>
      </div>

      {/* Featured post — editorial split panel with 16:9 cover */}
      <MotionLink
        href={`/writing/${featured.slug}`}
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.45 }}
        className="group relative mb-6 block overflow-hidden rounded-md border border-border bg-panel transition-colors hover:border-accent/60"
      >
        {/* Terminal title bar */}
        <div className="flex items-center justify-between gap-3 border-b border-border bg-bg/80 px-4 py-2 text-[10px] tracking-wider text-muted">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="text-accent">01</span>
            <span className="text-border">|</span>
            <FileText size={11} className="shrink-0 text-accent/80" />
            <span className="truncate text-fg/80">{featured.slug}.mdx</span>
          </div>
          <div className="flex shrink-0 items-center gap-3 tabular-nums">
            <span className="hidden text-muted sm:inline">
              {featured.wordCount}W
            </span>
            <span className="hidden text-muted sm:inline">
              {featured.readingTime}
            </span>
            <span className="text-accent">FEATURED</span>
          </div>
        </div>

        <div className="grid md:grid-cols-[1.15fr_1fr]">
          {/* Cover visual */}
          {featured.cover && (
            <div className="relative aspect-[16/9] overflow-hidden border-b border-border bg-bg md:aspect-auto md:min-h-[280px] md:border-b-0 md:border-r">
              <Image
                src={featured.cover}
                alt={featured.coverAlt ?? featured.title}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                sizes="(max-width: 768px) 100vw, 600px"
              />
            </div>
          )}

          {/* Editorial copy */}
          <div className="flex flex-col justify-between p-6 md:p-7">
            <div>
              <div className="flex flex-wrap items-center gap-2.5 text-[10px] tabular-nums">
                <span
                  className={`rounded-sm border px-2 py-0.5 uppercase tracking-widest ${sourceStyles[featured.source]}`}
                >
                  {featured.source}
                </span>
                <span className="text-muted">{featured.date}</span>
                <span className="text-border">/</span>
                <span className="text-muted">{featured.readingTime}</span>
              </div>

              <h3 className="mt-4 text-xl font-semibold leading-snug tracking-tight transition-colors group-hover:text-accent md:text-2xl">
                {featured.title}
              </h3>

              <p className="mt-3 text-xs leading-relaxed text-fg/70 md:text-sm">
                {featured.summary}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {featured.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-sm border border-border bg-bg px-2 py-0.5 text-[10px] text-fg/75"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-border/70 pt-4 text-xs">
              <span className="inline-flex items-center gap-2 text-accent">
                <span>Read full article</span>
                <ArrowRight
                  size={12}
                  className="transition-transform group-hover:translate-x-1"
                />
              </span>
              <span className="text-[10px] text-muted tabular-nums">
                {featured.lineCount}L
              </span>
            </div>
          </div>
        </div>
      </MotionLink>

      {/* Secondary posts — visual 16:9 thumbnail cards */}
      {rest.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {rest.map((post, i) => (
            <MotionLink
              key={post.slug}
              href={`/writing/${post.slug}`}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.35, delay: i * 0.05 }}
              className="group relative flex flex-col overflow-hidden rounded-md border border-border bg-panel transition-colors hover:border-accent/60"
            >
              {/* Thumbnail */}
              {post.cover && (
                <div className="relative aspect-[16/9] overflow-hidden border-b border-border bg-bg">
                  <Image
                    src={post.cover}
                    alt={post.coverAlt ?? post.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 360px"
                  />
                  <span className="absolute left-3 top-3 rounded-sm border border-border/80 bg-bg/85 px-1.5 py-0.5 text-[10px] font-medium text-accent tabular-nums backdrop-blur-sm">
                    {formatIndex(i + 2)}
                  </span>
                </div>
              )}

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-2 text-[10px] tabular-nums">
                  <span
                    className={`rounded-sm border px-1.5 py-0.5 uppercase tracking-wider ${sourceStyles[post.source]}`}
                  >
                    {post.source}
                  </span>
                  <span className="text-muted">
                    {post.date} · {post.readingTime}
                  </span>
                </div>

                <h3 className="mt-3.5 text-sm font-semibold leading-snug tracking-tight transition-colors group-hover:text-accent md:text-[15px]">
                  {post.title}
                </h3>
                <p className="mt-2.5 flex-1 text-xs leading-relaxed text-fg/65">
                  {post.summary}
                </p>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-border/70 pt-3.5 text-[10px]">
                  <div className="flex flex-wrap gap-1">
                    {post.tags.slice(0, 2).map((t) => (
                      <span
                        key={t}
                        className="rounded-sm border border-border bg-bg px-1.5 py-0.5 text-muted"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-accent">
                    read
                    <ArrowRight
                      size={11}
                      className="transition-transform group-hover:translate-x-0.5"
                    />
                  </span>
                </div>
              </div>
            </MotionLink>
          ))}
        </div>
      )}
    </section>
  );
}
