import { createFileRoute } from "@tanstack/react-router";
import { Pitch, parsePitchSearch } from "@/components/pitch/Pitch";
import { pageHead } from "@/seo";
import { PITCH_PAGE } from "@/site";

export const Route = createFileRoute("/pitch")({
  validateSearch: parsePitchSearch,
  head: ({ match }) => pageHead({ page: PITCH_PAGE, pathname: match.pathname }),
  component: Pitch,
});
