import Link from "next/link";
import { homepage } from "@/content/home";
import type { Post } from "@/lib/posts";

export function PostCards({
  posts,
  showDescription = false,
}: {
  posts: Post[];
  showDescription?: boolean;
}) {
  return (
    <div className="post-grid">
      {posts.map((post) => (
        <article key={post.slug}>
          <Link className="post-card" href={post.href}>
            <p className="post-meta">
              {post.tags[0]} <span aria-hidden="true">·</span>{" "}
              <time dateTime={post.date}>{post.dateLabel}</time>
            </p>
            {showDescription ? <h2>{post.title}</h2> : <h3>{post.title}</h3>}
            {showDescription && <p>{post.description}</p>}
            <span className="post-link">
              {homepage.blog.articleLink}
              <span aria-hidden="true">↗</span>
            </span>
          </Link>
        </article>
      ))}
    </div>
  );
}
