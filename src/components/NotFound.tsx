import { Link } from "@tanstack/react-router";

export function NotFound() {
  return (
    <div className="min-h-screen bg-[var(--color-bg-primary)] flex items-center justify-center px-6">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-3">Page not found</h1>
        <p className="text-[var(--color-text-secondary)] mb-6">
          This page does not exist.
        </p>
        <Link
          to="/"
          className="inline-block px-5 py-2.5 rounded-lg bg-[var(--color-accent)] text-white font-medium text-sm hover:bg-[var(--color-accent-hover)] transition-colors"
        >
          Back home
        </Link>
      </div>
    </div>
  );
}
