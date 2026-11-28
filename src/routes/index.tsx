import { createFileRoute } from "@tanstack/react-router";
import { App } from "@/App";
import { parseProjectsSearch } from "@/components/sections/Projects";
import { pageHead } from "@/seo";
import { HOME_PAGE, shareImagePath } from "@/site";

export const Route = createFileRoute("/")({
  validateSearch: parseProjectsSearch,
  head: ({ match }) =>
    pageHead({
      page: HOME_PAGE,
      pathname: match.pathname,
      shareImage: shareImagePath("/"),
    }),
  component: App,
});
