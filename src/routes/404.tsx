import { createFileRoute } from "@tanstack/react-router";
import { NotFound } from "@/components/NotFound";
import { pageHead } from "@/seo";
import { notFoundPage } from "@/site";

export const Route = createFileRoute("/404")({
  head: ({ match }) =>
    pageHead({
      page: notFoundPage(match.pathname),
      pathname: match.pathname,
      noindex: true,
    }),
  component: NotFound,
});
