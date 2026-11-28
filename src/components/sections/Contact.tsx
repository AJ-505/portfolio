import { Link } from "@tanstack/react-router";
import { portfolioData } from "@/data/portfolio";
import { SectionTitle } from "@/components/ui/SectionTitle";
import {
  GithubIcon,
  LinkedinIcon,
  TwitterIcon,
} from "@/components/icons/SocialIcons";

const iconMap = {
  github: GithubIcon,
  linkedin: LinkedinIcon,
  twitter: TwitterIcon,
} as const;

function PenIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

export function Contact() {
  const { socials } = portfolioData;

  return (
    <section className="relative mt-16 p-8 rounded-2xl bg-gradient-to-br from-[var(--color-bg-card)] to-[var(--color-bg-tertiary)] border border-[var(--color-border-subtle)] overflow-hidden">
      {/* Accent glow */}
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-[var(--color-accent)] opacity-[0.08] rounded-full blur-3xl" />

      <div className="relative">
        <SectionTitle className="mb-2">Let&apos;s Connect</SectionTitle>
        <p className="text-[var(--color-text-secondary)] mb-6 max-w-md">
          Open to internships, collaborations, and interesting projects. Reach
          out on any platform.
        </p>

        <div className="flex flex-wrap gap-3">
          <Link
            to="/blog"
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border)] hover:border-[var(--color-accent)] hover:bg-[var(--color-bg-secondary)] transition-all duration-200 group"
          >
            <PenIcon className="w-5 h-5 text-[var(--color-text-secondary)] group-hover:text-[var(--color-accent)] transition-colors" />
            <span className="font-medium">Writing</span>
          </Link>
          {socials.map(({ platform, url, icon }) => {
            const Icon = iconMap[icon];
            return (
              <a
                key={platform}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--color-bg-primary)] border border-[var(--color-border)] hover:border-[var(--color-accent)] hover:bg-[var(--color-bg-secondary)] transition-all duration-200 group"
              >
                <Icon className="w-5 h-5 text-[var(--color-text-secondary)] group-hover:text-[var(--color-accent)] transition-colors" />
                <span className="font-medium">{platform}</span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
