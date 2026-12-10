import Link from "next/link";
import { RevealHeading } from "@/components/RevealHeading";
import { inner } from "@/content/inner";

export function PageCta() {
  return (
    <aside className="inner-panel inner-cta" data-reveal="stagger">
      <RevealHeading as="h2" text={inner.cta.title} />
      <Link className="button button--primary" href="/contact">
        {inner.cta.label}
      </Link>
    </aside>
  );
}
