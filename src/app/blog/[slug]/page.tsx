import { MDXRemote } from "next-mdx-remote/rsc";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ComponentProps } from "react";
import { InnerPage } from "@/components/InnerPage";
import { PageCta } from "@/components/PageCta";
import { RevealHeading } from "@/components/RevealHeading";
import { inner } from "@/content/inner";
import { getPosts } from "@/lib/posts";

export const dynamicParams = false;

type Props = { params: Promise<{ slug: string }> };

const articleReveals = {
  h2: ({ children, ...props }: ComponentProps<"h2">) =>
    typeof children === "string" ? (
      <RevealHeading as="h2" id={props.id} className={props.className} text={children} />
    ) : (
      <h2 {...props} data-reveal="text">{children}</h2>
    ),
  p: (props: ComponentProps<"p">) => <p {...props} data-reveal="text" />,
  ol: (props: ComponentProps<"ol">) => <ol {...props} data-reveal="stagger" />,
  ul: (props: ComponentProps<"ul">) => <ul {...props} data-reveal="stagger" />,
};

export function generateStaticParams() {
  return getPosts().map(({ slug }) => ({ slug }));
}

async function getPost(params: Props["params"]) {
  const { slug } = await params;
  const post = getPosts().find((entry) => entry.slug === slug);
  if (!post) notFound();
  return post;
}

export async function generateMetadata({ params }: Props) {
  const { title, description } = await getPost(params);
  return { title, description };
}

export default async function BlogPost({ params }: Props) {
  const { content, date, dateLabel, description, tags, title } =
    await getPost(params);

  return (
    <InnerPage title={title} description={description}>
      <article className="inner-panel article-body">
        <div className="article-meta" data-reveal="text">
          <time dateTime={date}>{dateLabel}</time>
          <ul>
            {tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        </div>
        <MDXRemote source={content} components={articleReveals} />
      </article>
      <Link className="home-link backed-link" href="/blog">
        {inner.blog.allPosts}
      </Link>
      <PageCta />
    </InnerPage>
  );
}
