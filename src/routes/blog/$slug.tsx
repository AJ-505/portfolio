import { createFileRoute } from "@tanstack/react-router";
import { hasPost, requirePost } from "@/blog/posts";
import { PostPage } from "@/blog/PostPage";
import { pageHead } from "@/seo";
import { postPage, shareImagePath } from "@/site";

export const Route = createFileRoute("/blog/$slug")({
  params: { parse: ({ slug }) => (hasPost(slug) ? { slug } : false) },
  head: ({ params, match }) => {
    const post = requirePost(params.slug);
    return pageHead({
      page: postPage(post),
      pathname: match.pathname,
      shareImage: shareImagePath(match.pathname),
      publishedTime: post.date,
    });
  },
  component: PostRoute,
});

function PostRoute() {
  return <PostPage post={requirePost(Route.useParams().slug)} />;
}
