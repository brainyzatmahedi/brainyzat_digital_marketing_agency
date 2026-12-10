import { InnerPage } from "@/components/InnerPage";
import { PostCards } from "@/components/PostCards";
import { inner } from "@/content/inner";
import { getPosts } from "@/lib/posts";

export const metadata = {
  title: inner.blog.title,
  description: inner.blog.description,
};

export default function BlogPage() {
  return (
    <InnerPage {...metadata}>
      <PostCards posts={getPosts()} showDescription />
    </InnerPage>
  );
}
