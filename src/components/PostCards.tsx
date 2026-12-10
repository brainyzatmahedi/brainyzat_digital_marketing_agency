import Link from "next/link";
import { RevealHeading } from "@/components/RevealHeading";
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
    <div className="post-grid" data-reveal="stagger">
      {posts.map((post) => (
        <article key={post.slug}>
          <Link className="post-card" href={post.href}>
            <p className="post-meta" data-reveal="text">
              {post.tags[0]} <span aria-hidden="true">·</span>{" "}
              <time dateTime={post.date}>{post.dateLabel}</time>
            </p>
            <RevealHeading as={showDescription ? "h2" : "h3"} text={post.title} />
            {showDescription && <p data-reveal="text">{post.description}</p>}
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
