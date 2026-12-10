import { Container } from "@/components/ui/Container";
import { tagline } from "@/content/site";

const sections = [
  {
    scene: "hero",
    id: "hero",
    heading: "Design. Tech. Marketing.",
    text: tagline,
  },
  {
    scene: "about",
    id: "about",
    heading: "About BrainyZat",
    text: "A full-service digital marketing agency based in Dhaka.",
  },
  {
    scene: "capabilities",
    id: "capabilities",
    heading: "What we do",
    text: "Brand and design, web development, and digital marketing.",
  },
  {
    scene: "results",
    id: "results",
    heading: "Results",
    text: "Campaign and project results will appear here.",
  },
  {
    scene: "cta",
    id: "contact",
    heading: "Let’s talk",
    text: "Tell us about your next project.",
  },
];

export default function Home() {
  return (
    <main id="main-content" tabIndex={-1}>
      {sections.map(({ scene, id, heading, text }) => (
        <section
          className="scene min-h-screen"
          data-scene={scene}
          id={id}
          tabIndex={-1}
          key={scene}
          aria-labelledby={`${id}-title`}
        >
          <Container>
            {scene === "hero" ? (
              <h1 id={`${id}-title`}>{heading}</h1>
            ) : (
              <h2 id={`${id}-title`}>{heading}</h2>
            )}
            <p>{text}</p>
          </Container>
        </section>
      ))}
    </main>
  );
}
