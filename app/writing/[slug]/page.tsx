import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { ArrowLeft, ArrowRight, ExternalLink, FileText } from "lucide-react";
import { getAllPostsMeta, getPost, type PostMeta } from "@/lib/writing";
import { slugify } from "@/lib/slug";
import TableOfContents, { type TocItem } from "@/components/TableOfContents";
import { mdxComponents } from "@/components/mdx";

type Params = { slug: string };

const sourceStyles: Record<PostMeta["source"], string> = {
  Substack: "border-accent/40 text-accent bg-accent/10",
  "Substack Note": "border-amber/40 text-amber bg-amber/10",
  LinkedIn: "border-border text-fg/75 bg-bg",
};

export function generateStaticParams() {
  return getAllPostsMeta().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: "Not found" };
  return {
    title: `${post.title} — Sanjit Dash`,
    description: post.summary,
  };
}

// Strip fenced code blocks so headings/tags inside examples don't pollute TOC
function stripCodeFences(content: string): string {
  const lines = content.split(/\r?\n/);
  const out: string[] = [];
  let inCodeBlock = false;

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (!inCodeBlock) out.push(line);
  }
  return out.join("\n");
}

// Extract ## headings AND <Pillar n={N} title="..."> in document order
function extractToc(content: string): TocItem[] {
  const stripped = stripCodeFences(content);
  const pattern =
    /^##\s+(.+)$|<Pillar\b[^>]*\bn=\s*\{?\s*(\d+)\s*\}?[^>]*\btitle="([^"]+)"[^>]*>/gm;

  const items: TocItem[] = [];
  const seen = new Set<string>();
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(stripped)) !== null) {
    if (match[1]) {
      const label = match[1].replace(/\s*\{#[^}]+\}\s*$/, "").trim();
      const id = slugify(label);
      if (id && !seen.has(id)) {
        seen.add(id);
        items.push({ id, label });
      }
    } else if (match[2] && match[3]) {
      const id = `pillar-${match[2]}`;
      if (!seen.has(id)) {
        seen.add(id);
        items.push({ id, label: match[3].trim() });
      }
    }
  }

  return items;
}

export default async function PostPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const toc = extractToc(post.content);
  const related = getAllPostsMeta()
    .filter((p) => p.slug !== post.slug)
    .slice(0, 3);

  return (
    <div className="min-h-screen pt-16">
      <main className="mx-auto max-w-6xl px-6 py-10 md:py-14">
        {/* Back link */}
        <Link
          href="/writing"
          className="inline-flex items-center gap-1.5 text-xs text-muted transition-colors hover:text-accent"
        >
          <ArrowLeft size={12} />
          <span>cd ../writing</span>
        </Link>

        {/* Deep View-inspired editorial hero header */}
        <header className="mt-8 max-w-4xl">
          <div className="flex flex-wrap items-center gap-2.5 text-[10px]">
            <span
              className={`rounded-sm border px-2 py-0.5 uppercase tracking-widest ${sourceStyles[post.source]}`}
            >
              {post.source}
            </span>
            {post.tags.map((t) => (
              <span
                key={t}
                className="rounded-sm border border-border bg-panel px-2 py-0.5 uppercase tracking-wider text-muted"
              >
                {t}
              </span>
            ))}
          </div>

          <h1 className="mt-5 text-3xl font-semibold leading-[1.15] tracking-tight text-fg md:text-5xl">
            {post.title}
          </h1>

          {post.subtitle && (
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-fg/70 md:text-lg">
              {post.subtitle}
            </p>
          )}

          {/* Byline & telemetry bar */}
          <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-border py-3 text-[11px] tabular-nums text-muted">
            <span className="font-medium text-fg">By Sanjit Dash</span>
            <span className="text-border">|</span>
            <span>{post.date || "—"}</span>
            <span className="text-border">|</span>
            <span className="text-accent">{post.readingTime}</span>
            <span className="text-border">|</span>
            <span>{post.wordCount.toLocaleString()} words</span>
            <span className="text-border">|</span>
            <span>{post.lineCount} lines</span>
            <span className="ml-auto hidden items-center gap-1.5 text-[10px] lg:inline-flex">
              <FileText size={11} className="text-accent/70" />
              {post.slug}.mdx
            </span>
          </div>
        </header>

        {/* Full-width 16:9 hero cover image */}
        {post.cover && (
          <figure className="mt-8 overflow-hidden rounded-md border border-border bg-panel">
            <div className="relative aspect-[16/9] w-full bg-bg md:aspect-[21/9]">
              <Image
                src={post.cover}
                alt={post.coverAlt ?? post.title}
                fill
                className="object-cover"
                sizes="(max-width: 1200px) 100vw, 1152px"
                priority
              />
            </div>
            {post.coverAlt && (
              <figcaption className="flex items-center justify-between gap-4 border-t border-border bg-bg/60 px-4 py-2 text-[10px] text-muted">
                <span>
                  <span className="mr-1.5 text-accent">&gt;</span>
                  {post.coverAlt}
                </span>
                <span className="hidden shrink-0 uppercase tracking-widest sm:inline">
                  hero // 16:9
                </span>
              </figcaption>
            )}
          </figure>
        )}

        {/* Body + sticky TOC rail */}
        <div
          className={`mt-12 grid gap-12 ${
            toc.length > 0 ? "lg:grid-cols-[minmax(0,1fr)_240px]" : ""
          }`}
        >
          <div className="min-w-0 max-w-3xl">
            {/* Lead abstract */}
            {post.lead && (
              <div className="mb-8 rounded-md border border-border border-l-2 border-l-accent bg-panel/80 px-5 py-4 md:px-6 md:py-5">
                <div className="mb-2 text-[10px] uppercase tracking-widest text-accent">
                  {"// key_takeaway"}
                </div>
                <p className="text-sm font-medium leading-[1.8] text-fg md:text-base">
                  {post.lead}
                </p>
              </div>
            )}

            {/* Summary callout (skip if identical to lead) */}
            {post.summary && post.summary.trim() !== post.lead?.trim() && (
              <div className="mb-8 rounded-md border border-border bg-panel/50 px-5 py-4">
                <div className="text-[10px] uppercase tracking-widest text-muted">
                  # in_this_post
                </div>
                <p className="mt-2 text-xs leading-relaxed text-fg/80 md:text-sm">
                  {post.summary}
                </p>
              </div>
            )}

            {/* MDX Article content */}
            <article className="terminal-prose prose max-w-none prose-p:text-fg/80 prose-strong:text-fg prose-a:text-accent prose-a:decoration-accent/40 prose-a:underline-offset-4 hover:prose-a:decoration-accent prose-li:text-fg/80 prose-hr:border-border prose-code:before:content-none prose-code:after:content-none prose-th:border-border prose-th:text-fg prose-td:border-border prose-td:text-fg/80">
              <MDXRemote
                source={post.content}
                components={mdxComponents}
                options={{ blockJS: false, blockDangerousJS: true }}
              />
            </article>

            {/* Frontmatter-driven acknowledgements fallback */}
            {post.acknowledgements && (
              <section className="mt-16 overflow-hidden rounded-md border border-border bg-panel/60">
                <div className="flex items-center justify-between border-b border-border bg-bg/70 px-4 py-2 text-[10px] uppercase tracking-widest text-muted">
                  <span># acknowledgements</span>
                  <span>eof</span>
                </div>
                <p className="px-4 py-4 text-xs leading-relaxed text-fg/70 md:px-5 md:text-sm">
                  {post.acknowledgements}
                </p>
              </section>
            )}

            {/* Outbound source link */}
            {post.sourceUrl && (
              <div className="mt-12 overflow-hidden rounded-md border border-border bg-panel">
                <div className="flex items-center justify-between border-b border-border bg-bg/80 px-4 py-2 text-[10px] uppercase tracking-widest text-muted">
                  <span># origin</span>
                  <span>{post.source}</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 md:px-5">
                  <span className="text-xs text-fg/70">
                    Originally published on {post.source}.
                  </span>
                  <a
                    href={post.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-sm border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs text-accent transition-colors hover:bg-accent hover:text-bg"
                  >
                    <span>Open source</span>
                    <ExternalLink size={11} />
                  </a>
                </div>
              </div>
            )}
          </div>

          {toc.length > 0 && (
            <aside className="hidden lg:block">
              <TableOfContents items={toc} />
            </aside>
          )}
        </div>

        {/* Related articles grid */}
        {related.length > 0 && (
          <section className="mt-20 border-t border-border pt-12">
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <div className="text-xs text-muted">
                  <span className="text-accent">$</span> ls writing/ --more
                </div>
                <h2 className="mt-2 text-xl font-semibold tracking-tight md:text-2xl">
                  More from writing
                </h2>
              </div>
              <Link
                href="/writing"
                className="inline-flex items-center gap-1 text-xs text-accent hover:underline"
              >
                All posts
                <ArrowRight size={12} />
              </Link>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/writing/${item.slug}`}
                  className="group flex flex-col overflow-hidden rounded-md border border-border bg-panel transition-colors hover:border-accent/60"
                >
                  {item.cover && (
                    <div className="relative aspect-[16/9] overflow-hidden border-b border-border bg-bg">
                      <Image
                        src={item.cover}
                        alt={item.coverAlt ?? item.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        sizes="(max-width: 768px) 100vw, 360px"
                      />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between gap-2 text-[10px] tabular-nums">
                      <span
                        className={`rounded-sm border px-1.5 py-0.5 uppercase tracking-wider ${sourceStyles[item.source]}`}
                      >
                        {item.source}
                      </span>
                      <span className="text-muted">{item.readingTime}</span>
                    </div>
                    <h3 className="mt-3 flex-1 text-sm font-semibold leading-snug tracking-tight transition-colors group-hover:text-accent">
                      {item.title}
                    </h3>
                    <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-2.5 text-[10px] text-muted tabular-nums">
                      <span>{item.date}</span>
                      <span className="inline-flex items-center gap-1 text-accent">
                        read
                        <ArrowRight
                          size={10}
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
      </main>
    </div>
  );
}
