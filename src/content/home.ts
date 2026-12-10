import { brandName, ctaLabel, tagline } from "./site";

export const homepage = {
  hero: {
    lead: "Design. Tech.",
    emphasis: "Marketing.",
    supporting: tagline,
    primary: { label: ctaLabel, href: "#contact" },
    secondary: { label: "See our results", href: "#results" },
    scroll: "Scroll to explore",
  },
  about: {
    label: "Who we are",
    title: "Full-service digital marketing, based in Dhaka.",
    summary:
      "We bring design, development and digital marketing together to help businesses generate leads, win customers and grow online.",
    link: {
      label: "More about BrainyZat",
      href: "https://brainyzat.com/about/",
    },
  },
  results: {
    label: "Results",
    title: "Experience in numbers.",
    credentialsLabel: "Awards and certifications",
    credentials: ["TechBehemoths 2021 award", "Facebook and Google certified"],
  },
  social: {
    label: "Clients and testimonials",
    title: "Trusted by teams around the world.",
    clientsLabel: "Client companies",
    marquee: { pause: "Pause logos", play: "Play logos" },
    testimonials: {
      label: "Client testimonials",
      previous: "Previous",
      next: "Next",
      pause: "Pause testimonials",
      play: "Play testimonials",
    },
  },
  blog: {
    label: "Journal",
    title: "Ideas for your next move.",
    link: {
      label: "Visit the BrainyZat blog",
      href: "https://brainyzat.com/blog/",
    },
    articleLink: "Read article",
  },
  cta: {
    title: "Ready to start your next project?",
    wordmark: brandName,
    button: { label: ctaLabel, href: "https://brainyzat.com/contact/" },
  },
};
