import { createFileRoute } from "@tanstack/react-router";
import { Prototype } from "@/prototypes/proto-g/Prototype";
import { pageHead } from "@/seo";
import { designPage } from "@/site";

export const Route = createFileRoute("/7")({
  head: ({ match }) =>
    pageHead({ page: designPage("Stamp Album"), pathname: match.pathname }),
  component: Prototype,
});
