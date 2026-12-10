import Link from "next/link";
import { inner } from "@/content/inner";

export function PageCta() {
  return (
    <aside className="inner-panel inner-cta">
      <h2>{inner.cta.title}</h2>
      <Link className="button button--primary" href="/contact">
        {inner.cta.label}
      </Link>
    </aside>
  );
}
