import Link from "next/link";
import { InnerPage } from "@/components/InnerPage";
import { inner } from "@/content/inner";

export default function NotFound() {
  const { title, description, home } = inner.missing;
  return (
    <InnerPage title={title} description={description}>
      <Link className="button button--primary" href="/">
        {home}
      </Link>
    </InnerPage>
  );
}
