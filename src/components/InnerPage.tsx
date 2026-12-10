import type { ReactNode } from "react";
import { RevealHeading } from "@/components/RevealHeading";
import { Container } from "@/components/ui/Container";

export function InnerPage({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  return (
    <main
      id="main-content"
      className="home inner-page"
      data-scene="calm"
      tabIndex={-1}
    >
      <Container className="inner-layout">
        <header className="inner-heading">
          <RevealHeading as="h1" text={title} />
          {description && <p data-reveal="text">{description}</p>}
        </header>
        {children}
      </Container>
    </main>
  );
}
