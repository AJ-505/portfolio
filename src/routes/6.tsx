import { createFileRoute } from "@tanstack/react-router";
import { Prototype } from "@/prototypes/proto-c/Prototype";
import { pageHead } from "@/seo";
import { designPage } from "@/site";

const SPACE_GROTESK =
  "https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&display=swap";

export const Route = createFileRoute("/6")({
  head: ({ match }) => {
    const head = pageHead({ page: designPage("Blueprint"), pathname: match.pathname });
    return {
      ...head,
      links: [...head.links, { rel: "stylesheet", href: SPACE_GROTESK }],
    };
  },
  component: Prototype,
});
