import fs from "fs";
import path from "path";
import matter from "gray-matter";

const WRITING_DIR = path.join(process.cwd(), "content", "writing");
const PUBLIC_DIR = path.join(process.cwd(), "public");

export type PostMeta = {
  slug: string;
  title: string;
  subtitle?: string;
  date: string;
  source: "Substack" | "Substack Note" | "LinkedIn";
  sourceUrl: string;
  tags: string[];
  summary: string;
  cover?: string;
  coverAlt?: string;
  readingTime: string;
  wordCount: number;
  lineCount: number;

  // Optional editorial additions
  lead?: string;
  acknowledgements?: string;
};

export type Post = PostMeta & {
  content: string;
};

function computeReadingStats(content: string): {
  wordCount: number;
  lineCount: number;
  readingTime: string;
} {
  const plain = content
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#>*_`~\[\]()]/g, " ");
  const words = plain.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const lineCount = content.split(/\r?\n/).length;
  const minutes = Math.max(1, Math.round(wordCount / 220));
  return {
    wordCount,
    lineCount,
    readingTime: `${minutes} min read`,
  };
}

function resolveCover(cover: unknown): string | undefined {
  if (typeof cover !== "string" || !cover.trim()) return undefined;
  const trimmed = cover.trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (trimmed.startsWith("/")) {
    const filePath = path.join(PUBLIC_DIR, trimmed.replace(/^\/+/, ""));
    return fs.existsSync(filePath) ? trimmed : undefined;
  }
  return undefined;
}

function parsePostFile(file: string): { meta: PostMeta; content: string } {
  const slug = file.replace(/\.mdx$/, "");
  const raw = fs.readFileSync(path.join(WRITING_DIR, file), "utf8");
  const { data, content } = matter(raw);
  const stats = computeReadingStats(content);

  const meta: PostMeta = {
    slug,
    title: data.title ?? slug,
    subtitle: data.subtitle,
    date: data.date ?? "",
    source: data.source ?? "Substack",
    sourceUrl: data.sourceUrl ?? "",
    tags: Array.isArray(data.tags) ? data.tags : [],
    summary: data.summary ?? "",
    cover: resolveCover(data.cover),
    coverAlt: data.coverAlt,
    readingTime:
      typeof data.readingTime === "string" && data.readingTime.trim()
        ? data.readingTime.trim()
        : stats.readingTime,
    wordCount: stats.wordCount,
    lineCount: stats.lineCount,
    lead: data.lead,
    acknowledgements: data.acknowledgements,
  };

  return { meta, content };
}

export function getAllPostsMeta(): PostMeta[] {
  if (!fs.existsSync(WRITING_DIR)) return [];
  const files = fs.readdirSync(WRITING_DIR).filter((f) => f.endsWith(".mdx"));
  return files
    .map((file) => parsePostFile(file).meta)
    .sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getPost(slug: string): Post | null {
  const file = path.join(WRITING_DIR, `${slug}.mdx`);
  if (!fs.existsSync(file)) return null;
  const { meta, content } = parsePostFile(`${slug}.mdx`);
  return {
    ...meta,
    content,
  };
}
