import { createFileRoute } from "@tanstack/react-router";
import { Prototype } from "@/prototypes/proto-mixer/Prototype";
import { pageHead } from "@/seo";
import { designPage } from "@/site";

export const Route = createFileRoute("/2")({
  head: ({ match }) =>
    pageHead({ page: designPage("Mixing Console"), pathname: match.pathname }),
  component: Prototype,
});
