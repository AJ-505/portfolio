import { createFileRoute, notFound } from "@tanstack/react-router";
import { getPost } from "@/blog/posts";
import { PostNotFound, PostPage } from "@/blog/PostPage";
import { pageHead } from "@/seo";
import { notFoundPage, postPage, shareImagePath } from "@/site";

export const Route = createFileRoute("/blog/$slug")({
  loader: ({ params }) => {
    const post = getPost(params.slug);
    if (!post) throw notFound();
    return post;
  },
  head: ({ params, match }) => {
    const post = getPost(params.slug);
    return post
      ? pageHead({
          page: postPage(post),
          pathname: match.pathname,
          shareImage: shareImagePath(match.pathname),
          publishedTime: post.date,
        })
      : pageHead({
          page: notFoundPage(match.pathname),
          pathname: match.pathname,
          noindex: true,
        });
  },
  component: PostRoute,
  notFoundComponent: () => <PostNotFound slug={Route.useParams().slug} />,
});

function PostRoute() {
  return <PostPage post={Route.useLoaderData()} />;
}
