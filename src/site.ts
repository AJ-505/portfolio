export const SITE_NAME = "Abasiono Mbat";

export interface Page {
  title: string;
  description: string;
}

export const HOME_PAGE: Page = {
  title: "Abasiono Mbat | AI-Native Software Engineer",
  description:
    "AI-native software engineer. CS student at Pan-Atlantic University, Lagos. I build AI-powered products and ship them fast with teams.",
};

export const BLOG_PAGE: Page = {
  title: "Writing | Abasiono Mbat",
  description: "Essays and notes on things I can't stop thinking about.",
};

export const PITCH_PAGE: Page = {
  title: "EY Pitch | Abasiono Mbat",
  description: "Abasiono Mbat's pitch deck for EY.",
};

export const DESIGNS_PAGE: Page = {
  title: "Portfolio concepts | Abasiono Mbat",
  description:
    "Redesigns of this portfolio, each built around a single interactive idea.",
};

export function postPage(post: Page): Page {
  return {
    title: `${post.title} | Abasiono Mbat's Blog`,
    description:
      post.description || `${post.title}, an essay by Abasiono Mbat.`,
  };
}

export function designPage(name: string): Page {
  return {
    title: `${name} | Abasiono Mbat`,
    description: `${name}, a portfolio concept by Abasiono Mbat.`,
  };
}

export function notFoundPage(pathname: string): Page {
  return {
    title: "Not found | Abasiono Mbat",
    description: `Nothing lives at ${pathname}.`,
  };
}

export const SHARE_IMAGE = { width: 1200, height: 630 } as const;

export function shareImagePath(pathname: string): string {
  return pathname === "/" ? "/og/home.png" : `/og${pathname}.png`;
}
