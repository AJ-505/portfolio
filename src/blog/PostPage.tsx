import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { renderMarkdown, formatDate, type Post } from "./posts";
import { Tag } from "@/components/ui/Tag";

const backLinkClass =
  "text-sm text-[var(--color-accent)] hover:text-[var(--color-accent-hover)] transition-colors";

export function PostPage({ post }: { post: Post }) {
  const html = useMemo(() => renderMarkdown(post.body), [post.body]);
  const isEmpty = post.body.length === 0;

  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)]">
      <div
        className="fixed inset-0 pointer-events-none opacity-[0.015]"
        style={{
          backgroundImage: `
            linear-gradient(var(--color-text-primary) 1px, transparent 1px),
            linear-gradient(90deg, var(--color-text-primary) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
        }}
      />

      <main className="relative max-w-2xl mx-auto px-6 py-16 sm:py-24">
        <div className="opacity-0 animate-fade-in">
          <Link
            to="/blog"
            className="text-sm text-[var(--color-text-tertiary)] hover:text-[var(--color-accent)] transition-colors"
          >
            &larr; All writing
          </Link>
        </div>

        <header className="mt-8 mb-10 pb-8 border-b border-[var(--color-border-subtle)] opacity-0 animate-fade-in animate-delay-1">
          <div className="flex items-center gap-3 text-sm text-[var(--color-text-tertiary)] mb-4">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span className="text-[var(--color-border)]">|</span>
            {isEmpty ? (
              <span className="text-[var(--color-accent)]">Coming soon</span>
            ) : (
              <span>{post.readingMinutes} min read</span>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-4 text-balance">
            {post.title}
          </h1>

          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <Tag key={tag} variant="outline">
                {tag}
              </Tag>
            ))}
          </div>
        </header>

        {isEmpty ? (
          <>
            <p className="text-[var(--color-text-tertiary)] italic mb-10">
              Coming soon
            </p>
            <div className="mt-16 opacity-0 animate-fade-in animate-delay-3">
              <Link to="/blog" className={backLinkClass}>
                &larr; Back to all writing
              </Link>
            </div>
          </>
        ) : (
          <>
            <article
              className="post-prose opacity-0 animate-fade-in animate-delay-2"
              dangerouslySetInnerHTML={{ __html: html }}
            />
            <footer className="mt-16 pt-8 border-t border-[var(--color-border-subtle)] opacity-0 animate-fade-in animate-delay-3">
              <p className="text-[var(--color-text-secondary)] mb-4">
                Thanks for reading. Would love to hear your comments, arguments and feedback.
              </p>
              <Link to="/blog" className={backLinkClass}>
                &larr; Back to all writing
              </Link>
            </footer>
          </>
        )}
      </main>
    </div>
  );
}
