import path from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { readPosts, shareCards } from "./scripts/share-cards.ts";

const root = path.dirname(fileURLToPath(import.meta.url));

const siteUrl = (
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://abasiono-mbat-portfolio.vercel.app")
).replace(/\/+$/, "");

function isPagePath(pathname: string): boolean {
  return pathname === "/" || !/(\/|\.\w+)$/.test(pathname);
}

export default defineConfig(async () => {
  const posts = await readPosts(root);

  return {
    define: {
      "import.meta.env.VITE_SITE_URL": JSON.stringify(siteUrl),
    },
    resolve: {
      alias: { "@": path.resolve(root, "src") },
    },
    plugins: [
      devtools({ consolePiping: { enabled: false } }),
      tailwindcss(),
      tanstackStart({
        pages: [
          { path: "/" },
          { path: "/blog" },
          ...posts.map((post) => ({ path: `/blog/${post.slug}` })),
        ],
        prerender: {
          enabled: true,
          crawlLinks: true,
          failOnError: true,
          filter: ({ path }) => isPagePath(path),
        },
        spa: {
          enabled: true,
          maskPath: "/404",
          prerender: { outputPath: "/404", crawlLinks: false },
        },
      }),
      viteReact(),
      shareCards({ root, siteUrl }),
    ],
  };
});
