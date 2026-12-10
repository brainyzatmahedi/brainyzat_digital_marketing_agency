"use client";

import { Container } from "@/components/ui/Container";
import { RevealHeading } from "@/components/RevealHeading";
import { process } from "@/content/process";
import { useSceneStore } from "@/store/sceneStore";

export function Process() {
  const active = useSceneStore((state) =>
    state.sectionId?.startsWith("process-") ? state.sectionId : null,
  );

  return (
    <section
      className="process-section"
      id="process"
      aria-labelledby="process-title"
    >
      <Container>
        <RevealHeading as="h2" className="process-heading" id="process-title" text={process.title} />
      </Container>
      <ol className="process-list">
        {process.steps.map(({ scene, number, title, description }) => (
          <li
            className="process-step"
            id={scene}
            data-scene={scene}
            aria-current={active === scene ? "step" : undefined}
            key={scene}
          >
            <Container className="process-layout">
              <span className="process-numeral" aria-hidden="true" data-reveal="text">
                {number}
              </span>
              <div className="process-copy">
                <RevealHeading as="h3" text={title} />
                <p data-reveal="text">{description}</p>
              </div>
            </Container>
          </li>
        ))}
      </ol>
    </section>
  );
}
