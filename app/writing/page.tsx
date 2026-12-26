import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, FileText } from "lucide-react";
import { getAllPostsMeta, type PostMeta } from "@/lib/writing";

export const metadata = {
  title: "Writing — Sanjit Dash",
  description:
    "Notes on backend systems, agent architecture, and how teams actually build with AI.",
};

const sourceStyles: Record<PostMeta["source"], string> = {
  Substack: "border-accent/40 text-accent bg-accent/10",
  "Substack Note": "border-amber/40 text-amber bg-amber/10",
  LinkedIn: "border-border text-fg/75 bg-bg",
};

function formatIndex(n: number) {
  return String(n).padStart(2, "0");
}

export default function WritingIndex() {
  const posts = getAllPostsMeta();
  const [featured, ...rest] = posts;
  const totalWords = posts.reduce((acc, p) => acc + p.wordCount, 0);
  const totalLines = posts.reduce((acc, p) => acc + p.lineCount, 0);
  const latestDate = posts[0]?.date ?? "—";

  return (
    <div className="min-h-screen pt-16">
      <main className="mx-auto max-w-6xl px-6 py-10 md:py-14">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-muted transition-colors hover:text-accent"
        >
          <ArrowLeft size={12} />
          <span>cd ~/</span>
        </Link>

        {/* Header panel */}
        <section className="mt-6 overflow-hidden rounded-md border border-border bg-panel">
          <div className="flex items-center justify-between border-b border-border bg-bg/80 px-5 py-2 text-[10px] tracking-wider text-muted">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-accent/80" />
              <span>archive: ~/writing/</span>
            </div>
            <span className="tabular-nums">drwxr-xr-x</span>
          </div>

          <div className="flex flex-col justify-between gap-6 p-6 md:flex-row md:items-end md:p-8">
            <div>
              <div className="text-xs text-muted">
                <span className="text-accent">$</span> ls -la writing/
              </div>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
                Writing
              </h1>
              <p className="mt-3 max-w-2xl text-xs leading-relaxed text-fg/70 md:text-sm">
                Deep dives on backend architecture, AI agent memory, distributed
                failure modes, and how engineering teams build with AI.
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-px border border-border bg-border text-xs tabular-nums sm:grid-cols-4 md:shrink-0">
              <div className="bg-bg/70 px-3.5 py-2.5">
                <dt className="text-[10px] uppercase tracking-widest text-muted">
                  posts
                </dt>
                <dd className="mt-1 font-semibold text-accent">
                  {formatIndex(posts.length)}
                </dd>
              </div>
              <div className="bg-bg/70 px-3.5 py-2.5">
                <dt className="text-[10px] uppercase tracking-widest text-muted">
                  words
                </dt>
                <dd className="mt-1 font-semibold text-fg">
                  {totalWords.toLocaleString()}
                </dd>
              </div>
              <div className="bg-bg/70 px-3.5 py-2.5">
                <dt className="text-[10px] uppercase tracking-widest text-muted">
                  lines
                </dt>
                <dd className="mt-1 font-semibold text-fg">
                  {totalLines.toLocaleString()}
                </dd>
              </div>
              <div className="bg-bg/70 px-3.5 py-2.5">
                <dt className="text-[10px] uppercase tracking-widest text-muted">
                  latest
                </dt>
                <dd className="mt-1 font-semibold text-fg">{latestDate}</dd>
              </div>
            </dl>
          </div>
        </section>

        {posts.length === 0 ? (
          <div className="mt-10 rounded-md border border-border bg-panel px-6 py-12 text-center text-xs text-muted">
            (empty directory — add .mdx files to content/writing/)
          </div>
        ) : (
          <>
            {/* Featured editorial lead card */}
            {featured && (
              <Link
                href={`/writing/${featured.slug}`}
                className="group mt-10 block overflow-hidden rounded-md border border-border bg-panel transition-colors hover:border-accent/60"
              >
                <div className="flex items-center justify-between gap-3 border-b border-border bg-bg/80 px-4 py-2 text-[10px] tracking-wider text-muted">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="text-accent">01</span>
                    <span className="text-border">|</span>
                    <FileText size={11} className="shrink-0 text-accent/80" />
                    <span className="truncate text-fg/80">
                      {featured.slug}.mdx
                    </span>
                  </div>
                  <span className="text-accent">LATEST</span>
                </div>

                <div className="grid md:grid-cols-[1.2fr_1fr]">
                  {featured.cover && (
                    <div className="relative aspect-[16/9] overflow-hidden border-b border-border bg-bg md:aspect-auto md:min-h-[320px] md:border-b-0 md:border-r">
                      <Image
                        src={featured.cover}
                        alt={featured.coverAlt ?? featured.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        sizes="(max-width: 768px) 100vw, 680px"
                        priority
                      />
                    </div>
                  )}

                  <div className="flex flex-col justify-between p-6 md:p-8">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5 text-[10px] tabular-nums">
                        <span
                          className={`rounded-sm border px-2 py-0.5 uppercase tracking-widest ${sourceStyles[featured.source]}`}
                        >
                          {featured.source}
                        </span>
                        <span className="text-muted">{featured.date}</span>
                        <span className="text-border">/</span>
                        <span className="text-muted">
                          {featured.readingTime}
                        </span>
                      </div>

                      <h2 className="mt-4 text-2xl font-semibold leading-snug tracking-tight transition-colors group-hover:text-accent md:text-3xl">
                        {featured.title}
                      </h2>

                      {featured.subtitle && (
                        <p className="mt-2.5 text-xs leading-relaxed text-fg/75 md:text-sm">
                          {featured.subtitle}
                        </p>
                      )}

                      <p className="mt-4 text-xs leading-relaxed text-fg/65">
                        {featured.summary}
                      </p>

                      <div className="mt-5 flex flex-wrap gap-1.5">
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

                    <div className="mt-7 flex items-center justify-between border-t border-border/70 pt-4 text-xs">
                      <span className="inline-flex items-center gap-1.5 text-accent">
                        Read article
                        <ArrowRight
                          size={12}
                          className="transition-transform group-hover:translate-x-1"
                        />
                      </span>
                      <span className="text-[10px] text-muted tabular-nums">
                        {featured.wordCount.toLocaleString()}W ·{" "}
                        {featured.lineCount}L
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            )}

            {/* Editorial grid for all remaining posts */}
            {rest.length > 0 && (
              <section className="mt-10">
                <div className="mb-5 flex items-center justify-between border-b border-border pb-3 text-[10px] uppercase tracking-widest text-muted">
                  <span># all_articles</span>
                  <span className="tabular-nums">
                    {formatIndex(rest.length)} more
                  </span>
                </div>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {rest.map((post, i) => (
                    <Link
                      key={post.slug}
                      href={`/writing/${post.slug}`}
                      className="group flex flex-col overflow-hidden rounded-md border border-border bg-panel transition-colors hover:border-accent/60"
                    >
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

                        <h2 className="mt-3.5 text-base font-semibold leading-snug tracking-tight transition-colors group-hover:text-accent">
                          {post.title}
                        </h2>
                        <p className="mt-2.5 flex-1 text-xs leading-relaxed text-fg/65">
                          {post.summary}
                        </p>

                        <div className="mt-5 flex flex-wrap gap-1.5">
                          {post.tags.map((t) => (
                            <span
                              key={t}
                              className="rounded-sm border border-border bg-bg px-1.5 py-0.5 text-[10px] text-muted"
                            >
                              {t}
                            </span>
                          ))}
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-border/70 pt-3.5 text-[10px]">
                          <span className="text-muted tabular-nums">
                            {post.wordCount.toLocaleString()}W ·{" "}
                            {post.lineCount}L
                          </span>
                          <span className="inline-flex items-center gap-1 text-accent">
                            read
                            <ArrowRight
                              size={11}
                              className="transition-transform group-hover:translate-x-0.5"
                            />
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
