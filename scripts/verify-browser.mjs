import { createServer } from "node:http";
import { mkdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright";

const OUT_DIR = path.resolve(process.env.OUT_DIR ?? "dist/client");
const BASE = process.env.BASE_URL;
const SHOTS_DIR = process.env.SHOTS_DIR;
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".png": "image/png",
  ".pdf": "application/pdf",
};

async function resolveFile(pathname) {
  for (const candidate of [pathname, path.join(pathname, "index.html")]) {
    const file = path.join(OUT_DIR, candidate);
    if (!file.startsWith(OUT_DIR)) return null;
    if (await stat(file).then((s) => s.isFile(), () => false)) return file;
  }
  return null;
}

function serveLikeVercel() {
  const server = createServer(async (req, res) => {
    const { pathname } = new URL(req.url, "http://localhost");
    if (pathname.length > 1 && pathname.endsWith("/")) {
      res.writeHead(308, { Location: pathname.slice(0, -1) }).end();
      return;
    }
    const file = await resolveFile(decodeURIComponent(pathname));
    const served = file ?? path.join(OUT_DIR, "404.html");
    res.writeHead(file ? 200 : 404, {
      "Content-Type": TYPES[path.extname(served)] ?? "application/octet-stream",
    });
    res.end(await readFile(served));
  });
  return new Promise((resolve) =>
    server.listen(0, "127.0.0.1", () => resolve(server)),
  );
}

let failures = 0;
const check = (label, passed, detail = "") => {
  console.log(`${passed ? "ok  " : "FAIL"}  ${label}${passed || !detail ? "" : `: ${detail}`}`);
  if (!passed) failures += 1;
};

if (SHOTS_DIR) await mkdir(SHOTS_DIR, { recursive: true });
const server = BASE ? null : await serveLikeVercel();
const base = BASE ?? `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch();

async function open(pathname, viewport = { width: 1440, height: 900 }) {
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("console", (message) => {
    if (message.type() === "error" && !message.text().includes("status of 404")) {
      errors.push(message.text());
    }
  });
  page.on("requestfailed", (request) => {
    if (request.url().startsWith(base)) errors.push(`request failed: ${request.url()}`);
  });
  const response = await page.goto(base + pathname, { waitUntil: "networkidle" });
  return { page, errors, status: response?.status() };
}

const titleIs = (page, title) =>
  page.waitForFunction((t) => document.title === t, title, { timeout: 5000 }).then(
    () => true,
    () => false,
  );

const pages = [
  ["/", "Abasiono Mbat | AI-Native Software Engineer", 200],
  ["/?tab=school", "Abasiono Mbat | AI-Native Software Engineer", 200],
  ["/blog", "Writing | Abasiono Mbat", 200],
  ["/blog/the-ease-paradox", "The Ease Paradox | Abasiono Mbat's Blog", 200],
  ["/pitch", "EY Pitch | Abasiono Mbat", 200],
  ["/1", "Portfolio concepts | Abasiono Mbat", 200],
  ["/2", "Mixing Console | Abasiono Mbat", 200],
  ["/3", "Card Catalog | Abasiono Mbat", 200],
  ["/4", "Star Chart | Abasiono Mbat", 200],
  ["/5", "Risograph | Abasiono Mbat", 200],
  ["/6", "Blueprint | Abasiono Mbat", 200],
  ["/7", "Stamp Album | Abasiono Mbat", 200],
  ["/blog/does-not-exist", "Not found | Abasiono Mbat", 404],
  ["/does-not-exist", "Not found | Abasiono Mbat", 404],
  ["/a/b/c", "Not found | Abasiono Mbat", 404],
];

for (const [pathname, title, expectedStatus] of pages) {
  const { page, errors, status } = await open(pathname);
  check(`${pathname}: status ${expectedStatus}`, status === expectedStatus, String(status));
  check(`${pathname}: title`, await titleIs(page, title), await page.title());
  const text = await page.evaluate(() => document.body.innerText.trim().length);
  check(`${pathname}: content rendered`, text > 20, `${text} chars`);
  if (expectedStatus === 404) {
    const heading = page.getByRole("heading", { name: "Page not found" });
    check(`${pathname}: shows not found`, await heading.isVisible());
  }
  check(`${pathname}: no errors`, errors.length === 0, errors.join(" | "));
  if (SHOTS_DIR) {
    const name = pathname.replace(/[^\w-]+/g, "_").replace(/^_|_$/g, "") || "home";
    await page.screenshot({ path: path.join(SHOTS_DIR, `${name}.png`) });
  }
  await page.close();
}

{
  const { page, errors } = await open("/?tab=school");
  const selected = await page.locator('[role="tab"][aria-selected="true"]').textContent();
  check("?tab=school selects the School tab", /school/i.test(selected ?? ""), selected);
  await page.getByRole("tab").first().click();
  await page.waitForURL(base + "/");
  check("default tab clears ?tab", page.url() === base + "/", page.url());
  check("tabs: no errors", errors.length === 0, errors.join(" | "));
  await page.close();
}

{
  const { page, errors } = await open("/");
  await page.locator('a[href="/blog"]').first().click();
  await page.waitForURL(base + "/blog");
  check("client nav to /blog sets title", await titleIs(page, "Writing | Abasiono Mbat"));
  await page.getByRole("link", { name: /The Ease Paradox/ }).click();
  await page.waitForURL(/the-ease-paradox$/);
  check(
    "client nav to post sets title",
    await titleIs(page, "The Ease Paradox | Abasiono Mbat's Blog"),
  );
  const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
  check("client nav to post sets canonical", canonical?.endsWith("/blog/the-ease-paradox"), canonical);
  await page.goBack();
  check("back button restores /blog title", await titleIs(page, "Writing | Abasiono Mbat"));
  check("client nav: no errors", errors.length === 0, errors.join(" | "));
  await page.close();
}

{
  const { page } = await open("/blog/the-ease-paradox", { width: 390, height: 844 });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  check("post on mobile has no horizontal scroll", overflow <= 0, `${overflow}px`);
  await page.close();
}

await browser.close();
server?.close();

if (failures > 0) {
  console.log(`\n${failures} browser check(s) failed`);
  process.exit(1);
}
console.log("\nok  all browser checks passed");
