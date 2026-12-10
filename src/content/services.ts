export const services = {
  design: {
    title: "Design",
    intro:
      "Give your brand a clear identity and make every interaction easier to use.",
    items: [
      {
        slug: "branding-design",
        title: "Branding Design",
        description:
          "Build a visual identity that people recognise across every channel.",
      },
      {
        slug: "graphics-design",
        title: "Graphics Design",
        description:
          "Turn a clear message into graphics for campaigns, social feeds, and print.",
      },
      {
        slug: "product-design",
        title: "Product Design",
        description:
          "Shape an idea into a product people can understand, test, and use.",
      },
      {
        slug: "motion-and-3d-design",
        title: "Motion and 3D Design",
        description:
          "Use animation and depth to explain how a product works or tell its story.",
      },
      {
        slug: "ui-ux-design",
        title: "UI/UX Design",
        description:
          "Make each screen and next step clear to the people using it.",
      },
      {
        slug: "web-design",
        title: "Web Design",
        description:
          "Design a site that presents your offer clearly on phones and desktops.",
      },
    ],
  },
  tech: {
    title: "Tech",
    intro:
      "Build the websites, apps, and systems your team needs to serve customers.",
    items: [
      {
        slug: "web-development",
        title: "Web Development",
        description:
          "Build fast, accessible websites that your team can maintain.",
      },
      {
        slug: "software-development",
        title: "Software Development",
        description: "Create software around the way your team already works.",
      },
      {
        slug: "mobile-app",
        title: "Mobile App",
        description:
          "Build mobile apps with clear flows for the tasks users do most.",
      },
      {
        slug: "technical-support",
        title: "Technical Support",
        description:
          "Diagnose issues and keep your site or application running.",
      },
      {
        slug: "quality-assurance",
        title: "Quality Assurance",
        description:
          "Test key journeys and catch problems before customers encounter them.",
      },
      {
        slug: "artificial-intelligence",
        title: "Artificial Intelligence",
        description:
          "Identify routine work AI can help with and keep people in control of decisions.",
      },
    ],
  },
  marketing: {
    title: "Marketing",
    intro:
      "Reach the right audience, learn what works, and use that evidence to improve the next campaign.",
    items: [
      {
        slug: "digital-marketing",
        title: "Digital Marketing",
        description: "Plan campaigns around the outcomes you want to measure.",
      },
      {
        slug: "social-media-marketing",
        title: "Social Media Marketing",
        description: "Give people a reason to follow, respond, and come back.",
      },
      {
        slug: "content-marketing",
        title: "Content Marketing",
        description:
          "Answer the questions customers ask before they decide to buy.",
      },
      {
        slug: "email-marketing",
        title: "Email Marketing",
        description:
          "Send useful emails at the right moments in the customer journey.",
      },
      {
        slug: "youtube-marketing",
        title: "YouTube Marketing",
        description:
          "Plan videos around topics your audience is already looking for.",
      },
      {
        slug: "seo-aeo-geo",
        title: "SEO / AEO / GEO",
        description:
          "Make your content easier to find in search engines and AI answers.",
      },
      {
        slug: "marketing-automation",
        title: "Marketing Automation",
        description:
          "Automate repeatable campaign tasks like follow-ups and lead routing.",
      },
    ],
  },
} as const;

export const pillarOrder = ["design", "tech", "marketing"] as const;
export type Pillar = keyof typeof services;
export type ServiceSlug = (typeof services)[Pillar]["items"][number]["slug"];

export function getScenePillar(sceneId: string | null): Pillar | undefined {
  return pillarOrder.find((pillar) => sceneId === `cap-${pillar}`);
}
