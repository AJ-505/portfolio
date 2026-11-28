import { createFileRoute } from "@tanstack/react-router";
import { BlogIndex } from "@/blog/BlogIndex";
import { pageHead } from "@/seo";
import { BLOG_PAGE, shareImagePath } from "@/site";

export const Route = createFileRoute("/blog/")({
  head: ({ match }) =>
    pageHead({
      page: BLOG_PAGE,
      pathname: match.pathname,
      shareImage: shareImagePath("/blog"),
    }),
  component: BlogIndex,
});
