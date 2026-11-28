import { SHARE_IMAGE, shareImagePath, type Page } from "./site";

const SITE_URL = import.meta.env.VITE_SITE_URL;

interface PageHeadOptions {
  page: Page;
  pathname: string;
  shareImage?: string;
  publishedTime?: string;
  noindex?: boolean;
}

export function pageHead({
  page: { title, description },
  pathname,
  shareImage = shareImagePath("/"),
  publishedTime,
  noindex = false,
}: PageHeadOptions) {
  const url = new URL(pathname.replace(/(.)\/+$/, "$1"), SITE_URL).href;
  const image = new URL(shareImage, SITE_URL).href;

  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:type", content: publishedTime ? "article" : "website" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:image", content: image },
      { property: "og:image:type", content: "image/png" },
      { property: "og:image:width", content: String(SHARE_IMAGE.width) },
      { property: "og:image:height", content: String(SHARE_IMAGE.height) },
      { property: "og:image:alt", content: title },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: image },
      ...(publishedTime
        ? [{ property: "article:published_time", content: publishedTime }]
        : []),
      ...(noindex ? [{ name: "robots", content: "noindex" }] : []),
    ],
    links: [{ rel: "canonical", href: url }],
  };
}
