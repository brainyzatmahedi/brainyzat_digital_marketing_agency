"use client";

import Link from "next/link";
import { InnerPage } from "@/components/InnerPage";
import { Button } from "@/components/ui/Button";
import { inner } from "@/content/inner";

export default function ErrorPage({ retry }: { retry: () => void }) {
  const { title, description } = inner.error;
  return (
    <InnerPage title={title} description={description}>
      <div className="home-actions">
        <Button onClick={retry}>{inner.error.retry}</Button>
        <Link className="home-link backed-link" href="/">
          {inner.missing.home}
        </Link>
      </div>
    </InnerPage>
  );
}
