import { Container } from "@/components/ui/Container";
import { tagline } from "@/content/site";
import type { SceneId } from "@/content/sceneMap";

const sections: {
  scene: SceneId;
  id: string;
  heading: string;
  text?: string;
}[] = [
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
    scene: "cap-design",
    id: "capabilities",
    heading: "Design",
  },
  { scene: "cap-tech", id: "cap-tech", heading: "Technology" },
  { scene: "cap-marketing", id: "cap-marketing", heading: "Marketing" },
  { scene: "process-1", id: "process-1", heading: "Process step 1" },
  { scene: "process-2", id: "process-2", heading: "Process step 2" },
  { scene: "process-3", id: "process-3", heading: "Process step 3" },
  { scene: "process-4", id: "process-4", heading: "Process step 4" },
  {
    scene: "results",
    id: "results",
    heading: "Results",
    text: "Campaign and project results will appear here.",
  },
  { scene: "social", id: "social", heading: "Social" },
  { scene: "blog", id: "blog", heading: "Blog" },
  { scene: "calm", id: "calm", heading: "Inner page preview" },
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
            {text && <p>{text}</p>}
          </Container>
        </section>
      ))}
    </main>
  );
}
