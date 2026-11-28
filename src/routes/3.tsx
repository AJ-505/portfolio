import { createFileRoute } from "@tanstack/react-router";
import { Prototype } from "@/prototypes/proto-catalog/Prototype";
import { pageHead } from "@/seo";
import { designPage } from "@/site";

export const Route = createFileRoute("/3")({
  head: ({ match }) =>
    pageHead({ page: designPage("Card Catalog"), pathname: match.pathname }),
  component: Prototype,
});
