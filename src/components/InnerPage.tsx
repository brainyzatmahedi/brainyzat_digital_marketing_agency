import type { ReactNode } from "react";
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
        <header className="home-scrim inner-heading">
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </header>
        {children}
      </Container>
    </main>
  );
}
