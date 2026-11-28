import { createFileRoute } from "@tanstack/react-router";
import { Hub } from "@/prototypes/Hub";
import { pageHead } from "@/seo";
import { DESIGNS_PAGE } from "@/site";

export const Route = createFileRoute("/1")({
  head: ({ match }) =>
    pageHead({ page: DESIGNS_PAGE, pathname: match.pathname }),
  component: Hub,
});
