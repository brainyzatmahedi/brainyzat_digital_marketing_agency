import { Container } from "@/components/ui/Container";
import { RevealHeading } from "@/components/RevealHeading";
import { pillarOrder, services } from "@/content/services";
import { ServiceList } from "./ServiceList";

export function Capabilities() {
  return pillarOrder.map((pillar) => {
    const { title, intro } = services[pillar];
    const id = `cap-${pillar}`;

    return (
      <section
        className="scene capability-scene"
        data-scene={id}
        id={pillar === "design" ? "capabilities" : id}
        tabIndex={-1}
        aria-labelledby={`${id}-title`}
        key={pillar}
      >
        <Container className="capability-layout">
          <div className="capability-intro" data-cube-occluder>
            <RevealHeading as="h2" id={`${id}-title`} text={title} />
            <p data-reveal="text">{intro}</p>
          </div>
          <ServiceList pillar={pillar} />
        </Container>
      </section>
    );
  });
}
