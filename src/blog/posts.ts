import { marked } from "marked";
import {
  byNewest,
  parseFrontmatter,
  parseTags,
  summarizePost,
  type PostSummary,
} from "./frontmatter";

export { formatDate } from "./frontmatter";

export interface Post extends PostSummary {
  tags: string[];
  body: string;
  readingMinutes: number;
}

const modules = import.meta.glob("../content/posts/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

export const posts: Post[] = Object.entries(modules)
  .map(([path, raw]) => {
    const { meta, body } = parseFrontmatter(raw);
    const words = body.split(/\s+/).length;
    return {
      ...summarizePost(path, meta),
      tags: parseTags(meta.tags),
      body,
      readingMinutes: body ? Math.max(1, Math.round(words / 200)) : 0,
    };
  })
  .sort(byNewest);

export function getPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}

export function renderMarkdown(body: string): string {
  return marked.parse(body, { async: false });
}
