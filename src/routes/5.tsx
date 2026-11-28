import { createFileRoute } from "@tanstack/react-router";
import { Prototype } from "@/prototypes/proto-riso/Prototype";
import { pageHead } from "@/seo";
import { designPage } from "@/site";

export const Route = createFileRoute("/5")({
  head: ({ match }) =>
    pageHead({ page: designPage("Risograph"), pathname: match.pathname }),
  component: Prototype,
});
