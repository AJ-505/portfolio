import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";

const OUT_DIR = path.resolve(process.env.OUT_DIR ?? "dist/client");
const POSTS_DIR = path.resolve("src/content/posts");
const PUBLIC_DIR = path.resolve("public");
const SITE_URL = (
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://abasiono-mbat-portfolio.vercel.app")
).replace(/\/+$/, "");
const MAX_SHARE_IMAGE_BYTES = 300 * 1024;
const REQUIRED_ROUTES = ["/", "/blog", "/pitch", "/1", "/2", "/3", "/4", "/5", "/6", "/7"];
const EXPECTED = {
  "/": {
    title: "Abasiono Mbat | AI-Native Software Engineer",
    "og:type": "website",
    body: "Abasiono Mbat",
  },
  "/blog": {
    title: "Writing | Abasiono Mbat",
    description: "Essays and notes on things I can't stop thinking about.",
    "og:type": "website",
    body: "Writing",
  },
  "/blog/the-ease-paradox": {
    title: "The Ease Paradox | Abasiono Mbat's Blog",
    description: "Why making things easy can make things hard",
    "og:type": "article",
    "article:published_time": "2026-09-08",
    body: "The Ease Paradox",
  },
};
const ONE_EACH = [
  "description",
  "og:type",
  "og:title",
  "og:description",
  "og:url",
  "og:image",
  "og:image:width",
  "og:image:height",
  "twitter:card",
  "twitter:title",
  "twitter:image",
];

let failures = 0;
const check = (label, passed, detail = "") => {
  if (passed) return;
  failures += 1;
  console.log(`FAIL  ${label}${detail ? `: ${detail}` : ""}`);
};

const decode = (value) =>
  value
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

function parseHead(html) {
  const head = html.slice(0, html.indexOf("</head>"));
  const tags = {};
  for (const [, attrs] of head.matchAll(/<meta\s([^>]*?)\/?>/g)) {
    const attr = Object.fromEntries(
      [...attrs.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, k, v]) => [k, decode(v)]),
    );
    const key = attr.name ?? attr.property;
    if (key) (tags[key] ??= []).push(attr.content);
  }
  const titles = [...head.matchAll(/<title>([^<]*)<\/title>/g)].map(([, t]) => decode(t));
  const canonicals = [...head.matchAll(/<link[^>]*rel="canonical"[^>]*href="([^"]*)"/g)].map(
    ([, href]) => decode(href),
  );
  return { tags, titles, canonicals };
}

function bodyText(html) {
  const body = html.slice(html.indexOf("<body"), html.lastIndexOf("</body>"));
  return decode(
    body
      .replace(/<script[\s\S]*?<\/script>/g, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  );
}

async function pngSize(file) {
  const bytes = await readFile(file);
  const isPng = bytes.subarray(1, 4).toString("ascii") === "PNG";
  return {
    isPng,
    width: isPng ? bytes.readUInt32BE(16) : 0,
    height: isPng ? bytes.readUInt32BE(20) : 0,
    size: bytes.length,
  };
}

async function htmlPages(dir, prefix = "") {
  const pages = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) pages.push(...(await htmlPages(full, `${prefix}/${entry.name}`)));
    else if (entry.name === "index.html") pages.push({ route: prefix || "/", file: full });
  }
  return pages;
}

async function verifyPage({ route, file }) {
  const html = await readFile(file, "utf8");
  const { tags, titles, canonicals } = parseHead(html);
  const url = new URL(route, SITE_URL).href;

  check(`${route}: one title`, titles.length === 1, `${titles.length} found`);
  check(`${route}: one canonical`, canonicals.length === 1, `${canonicals.length} found`);
  check(`${route}: canonical url`, canonicals[0] === url, canonicals[0]);
  for (const key of ONE_EACH) {
    check(`${route}: one ${key}`, tags[key]?.length === 1, `${tags[key]?.length ?? 0} found`);
  }
  check(`${route}: og:url`, tags["og:url"]?.[0] === url, tags["og:url"]?.[0]);
  check(`${route}: og:title matches title`, tags["og:title"]?.[0] === titles[0]);
  check(`${route}: indexable`, tags.robots === undefined, "a not-found page was prerendered, so a link is broken");
  check(`${route}: page body rendered`, bodyText(html).length > 20, "body is empty");

  const image = tags["og:image"]?.[0] ?? "";
  check(`${route}: og:image is absolute`, image.startsWith(`${SITE_URL}/`), image);
  const imageFile = path.join(OUT_DIR, new URL(image, SITE_URL).pathname);
  const png = await pngSize(imageFile).catch(() => null);
  check(`${route}: og:image exists`, png !== null, imageFile);
  if (png) {
    check(`${route}: og:image is PNG`, png.isPng);
    check(
      `${route}: og:image is 1200x630`,
      png.width === 1200 && png.height === 630,
      `${png.width}x${png.height}`,
    );
    check(`${route}: og:image is small`, png.size <= MAX_SHARE_IMAGE_BYTES, `${png.size} bytes`);
  }

  const expected = EXPECTED[route];
  if (!expected) return;
  check(`${route}: title`, titles[0] === expected.title, titles[0]);
  for (const [key, value] of Object.entries(expected)) {
    if (key === "title" || key === "body") continue;
    check(`${route}: ${key}`, tags[key]?.[0] === value, tags[key]?.[0]);
  }
  check(`${route}: body shows "${expected.body}"`, bodyText(html).includes(expected.body));
}

const pages = await htmlPages(OUT_DIR);
const routes = new Set(pages.map((page) => page.route));
const posts = (await readdir(POSTS_DIR))
  .filter((file) => file.endsWith(".md"))
  .map((file) => `/blog/${file.replace(/\.md$/, "").replace(/^\d{4}-\d{2}-\d{2}-/, "")}`);

for (const route of [...REQUIRED_ROUTES, ...posts]) {
  check(`${route}: prerendered`, routes.has(route));
}
const notFoundHtml = await readFile(path.join(OUT_DIR, "404.html"), "utf8").catch(() => "");
check("404.html exists", notFoundHtml.length > 0);
check("404.html is noindex", parseHead(notFoundHtml).tags.robots?.[0] === "noindex");
check("404.html body rendered", bodyText(notFoundHtml).includes("Page not found"), "body is empty");
for (const file of await readdir(PUBLIC_DIR, { recursive: true })) {
  const source = path.join(PUBLIC_DIR, file);
  if (!(await stat(source)).isFile()) continue;
  const built = await readFile(path.join(OUT_DIR, file)).catch(() => null);
  check(`public/${file}: copied unchanged`, built?.equals(await readFile(source)) === true);
}
for (const page of pages) await verifyPage(page);

if (failures > 0) {
  console.log(`\n${failures} check(s) failed across ${pages.length} pages`);
  process.exit(1);
}
console.log(`ok  ${pages.length} prerendered pages: ${[...routes].sort().join(", ")}`);
