import { Container } from "@/components/ui/Container";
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
          <div className="home-scrim capability-intro" data-cube-occluder>
            <h2 id={`${id}-title`}>{title}</h2>
            <p>{intro}</p>
          </div>
          <ServiceList pillar={pillar} />
        </Container>
      </section>
    );
  });
}
