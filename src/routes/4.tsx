import { createFileRoute } from "@tanstack/react-router";
import { Prototype } from "@/prototypes/proto-constellation/Prototype";
import { pageHead } from "@/seo";
import { designPage } from "@/site";

export const Route = createFileRoute("/4")({
  head: ({ match }) =>
    pageHead({ page: designPage("Star Chart"), pathname: match.pathname }),
  component: Prototype,
});
