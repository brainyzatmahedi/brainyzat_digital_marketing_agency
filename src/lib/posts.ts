import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { z } from "zod";

const directory = join(process.cwd(), "content", "posts");
const frontmatter = z.object({
  title: z.string().min(1),
  date: z.iso.date(),
  description: z.string().min(1),
  tags: z.array(z.string().min(1)).min(1),
});
const dateDisplay = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function getPosts() {
  return readdirSync(directory, { withFileTypes: true })
    .filter(
      (file) =>
        file.isFile() && /^[a-z0-9]+(?:-[a-z0-9]+)*\.mdx$/.test(file.name),
    )
    .map((file) => {
      const { content, data } = matter(
        readFileSync(join(directory, file.name), "utf8"),
      );
      const metadata = frontmatter.parse(data);
      const slug = file.name.slice(0, -4);
      return {
        ...metadata,
        slug,
        content,
        href: `/blog/${slug}`,
        dateLabel: dateDisplay.format(new Date(metadata.date)),
      };
    })
    .sort(
      (a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug),
    );
}

export type Post = ReturnType<typeof getPosts>[number];
