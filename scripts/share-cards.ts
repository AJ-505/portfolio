import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";
import satori, { type Font } from "satori";
import type { Plugin } from "vite";
import {
  byNewest,
  formatDate,
  parseFrontmatter,
  summarizePost,
  type PostSummary,
} from "../src/blog/frontmatter.ts";
import {
  BLOG_PAGE,
  HOME_PAGE,
  SHARE_IMAGE,
  SITE_NAME,
  shareImagePath,
} from "../src/site.ts";

const POSTS_DIR = "src/content/posts";

const COLORS = {
  background: "#0a0a0b",
  grid: "rgba(250, 250, 250, 0.035)",
  glow: "rgba(245, 158, 11, 0.16)",
  border: "#2a2a2e",
  text: "#fafafa",
  secondary: "#a1a1aa",
  tertiary: "#71717a",
  accent: "#f59e0b",
};

interface ShareCard {
  pathname: string;
  eyebrow: string;
  title: string;
  description: string;
  detail: string;
}

interface Element {
  type: string;
  props: { style: Record<string, string | number>; children?: unknown };
}

export async function readPosts(root: string): Promise<PostSummary[]> {
  const directory = path.join(root, POSTS_DIR);
  const files = (await readdir(directory)).filter((file) => file.endsWith(".md"));
  const posts = await Promise.all(
    files.map(async (file) => {
      const { meta } = parseFrontmatter(
        await readFile(path.join(directory, file), "utf8"),
      );
      return summarizePost(file, meta);
    }),
  );
  return posts.sort(byNewest);
}

function cardsFor(posts: PostSummary[]): ShareCard[] {
  return [
    {
      pathname: "/",
      eyebrow: "AI-native software engineer",
      title: SITE_NAME,
      description: HOME_PAGE.description,
      detail: "Lagos, Nigeria",
    },
    {
      pathname: "/blog",
      eyebrow: SITE_NAME,
      title: "Writing",
      description: BLOG_PAGE.description,
      detail: posts.length === 1 ? "1 essay" : `${posts.length} essays`,
    },
    ...posts.map((post) => ({
      pathname: `/blog/${post.slug}`,
      eyebrow: `${SITE_NAME}'s Blog`,
      title: post.title,
      description: post.description,
      detail: formatDate(post.date),
    })),
  ];
}

function h(
  type: string,
  style: Record<string, string | number>,
  ...children: unknown[]
): Element {
  return { type, props: { style, children } };
}

function titleSize(title: string): number {
  if (title.length <= 22) return 96;
  if (title.length <= 44) return 76;
  return 60;
}

function cardElement(card: ShareCard, host: string): Element {
  return h(
    "div",
    {
      width: "100%",
      height: "100%",
      display: "flex",
      backgroundColor: COLORS.background,
      backgroundImage: `radial-gradient(circle at 0% 0%, ${COLORS.glow}, transparent 55%), linear-gradient(${COLORS.grid} 1px, transparent 1px), linear-gradient(90deg, ${COLORS.grid} 1px, transparent 1px)`,
      backgroundSize: "100% 100%, 60px 60px, 60px 60px",
      color: COLORS.text,
      fontFamily: "Outfit",
    },
    h(
      "div",
      {
        position: "absolute",
        top: 72,
        right: 80,
        bottom: 72,
        left: 80,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      },
      h(
        "div",
        { display: "flex", flexDirection: "column" },
        h(
          "div",
          {
            display: "flex",
            alignItems: "center",
            fontFamily: "JetBrains Mono",
            fontSize: 24,
            letterSpacing: 3,
            textTransform: "uppercase",
            color: COLORS.accent,
          },
          h("div", {
            width: 40,
            height: 3,
            marginRight: 20,
            backgroundColor: COLORS.accent,
          }),
          card.eyebrow,
        ),
        h(
          "div",
          {
            marginTop: 40,
            fontSize: titleSize(card.title),
            fontWeight: 700,
            lineHeight: 1.05,
            letterSpacing: -2,
          },
          card.title,
        ),
        h(
          "div",
          {
            marginTop: 28,
            maxWidth: 940,
            fontSize: 36,
            lineHeight: 1.35,
            color: COLORS.secondary,
          },
          card.description,
        ),
      ),
      h(
        "div",
        {
          display: "flex",
          justifyContent: "space-between",
          paddingTop: 28,
          borderTop: `2px solid ${COLORS.border}`,
          fontFamily: "JetBrains Mono",
          fontSize: 24,
          color: COLORS.tertiary,
        },
        h("div", {}, host),
        h("div", {}, card.detail),
      ),
    ),
  );
}

async function loadFonts(root: string): Promise<Font[]> {
  const file = (pkg: string, name: string) =>
    readFile(path.join(root, "node_modules/@fontsource", pkg, "files", name));
  const [regular, bold, mono] = await Promise.all([
    file("outfit", "outfit-latin-400-normal.woff"),
    file("outfit", "outfit-latin-700-normal.woff"),
    file("jetbrains-mono", "jetbrains-mono-latin-500-normal.woff"),
  ]);
  return [
    { name: "Outfit", data: regular, weight: 400, style: "normal" },
    { name: "Outfit", data: bold, weight: 700, style: "normal" },
    { name: "JetBrains Mono", data: mono, weight: 500, style: "normal" },
  ];
}

async function renderCard(
  card: ShareCard,
  host: string,
  fonts: Font[],
): Promise<Buffer> {
  const svg = await satori(cardElement(card, host) as never, {
    ...SHARE_IMAGE,
    fonts,
  });
  return new Resvg(svg, { fitTo: { mode: "width", value: SHARE_IMAGE.width } })
    .render()
    .asPng();
}

export function shareCards({
  root,
  siteUrl,
}: {
  root: string;
  siteUrl: string;
}): Plugin[] {
  const host = new URL(siteUrl).host;
  let fonts: Promise<Font[]> | undefined;
  const cards = async () => cardsFor(await readPosts(root));
  const render = async (card: ShareCard) =>
    renderCard(card, host, await (fonts ??= loadFonts(root)));

  return [
    {
      name: "share-cards:serve",
      apply: "serve",
      configureServer(server) {
        server.middlewares.use(async (req, res, next) => {
          const pathname = req.url?.split("?")[0] ?? "";
          if (!pathname.startsWith("/og/")) return next();
          const card = (await cards()).find(
            (item) => shareImagePath(item.pathname) === pathname,
          );
          if (!card) return next();
          res.setHeader("Content-Type", "image/png");
          res.end(await render(card));
        });
      },
    },
    {
      name: "share-cards:build",
      apply: "build",
      applyToEnvironment: (environment) => environment.name === "client",
      async generateBundle() {
        const rendered = await Promise.all(
          (await cards()).map(async (card) => ({
            fileName: shareImagePath(card.pathname).slice(1),
            source: await render(card),
          })),
        );
        for (const asset of rendered) this.emitFile({ type: "asset", ...asset });
      },
    },
  ];
}
