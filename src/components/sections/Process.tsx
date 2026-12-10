"use client";

import { Container } from "@/components/ui/Container";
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
        <h2 className="process-heading" id="process-title">
          {process.title}
        </h2>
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
              <span className="process-numeral" aria-hidden="true">
                {number}
              </span>
              <div className="home-scrim process-copy">
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </Container>
          </li>
        ))}
      </ol>
    </section>
  );
}
