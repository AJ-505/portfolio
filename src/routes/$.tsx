import { createFileRoute } from "@tanstack/react-router";
import { NotFound } from "@/components/NotFound";
import { pageHead } from "@/seo";
import { NOT_FOUND_PAGE } from "@/site";

export const Route = createFileRoute("/$")({
  head: ({ match }) =>
    pageHead({
      page: NOT_FOUND_PAGE,
      pathname: match.pathname,
      noindex: true,
    }),
  component: NotFound,
});
