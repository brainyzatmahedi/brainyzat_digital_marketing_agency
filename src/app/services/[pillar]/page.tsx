import { notFound } from "next/navigation";
import { InnerPage } from "@/components/InnerPage";
import { PageCta } from "@/components/PageCta";
import { RevealHeading } from "@/components/RevealHeading";
import { inner } from "@/content/inner";
import { pillarOrder, services } from "@/content/services";

export const dynamicParams = false;

type Props = { params: Promise<{ pillar: string }> };

export function generateStaticParams() {
  return pillarOrder.map((pillar) => ({ pillar }));
}

async function getPillar(params: Props["params"]) {
  const { pillar } = await params;
  const match = pillarOrder.find((candidate) => candidate === pillar);
  if (!match) notFound();
  return services[match];
}

export async function generateMetadata({ params }: Props) {
  const { title, intro } = await getPillar(params);
  return { title, description: intro };
}

export default async function PillarPage({ params }: Props) {
  const { title, intro, items } = await getPillar(params);

  return (
    <InnerPage title={title} description={intro}>
      <nav
        className="inner-panel inner-jump-links"
        data-reveal="stagger"
        aria-label={inner.services.pillarLinks}
      >
        {items.map(({ slug, title }) => (
          <a className="home-link" href={`#${slug}`} key={slug}>
            {title}
          </a>
        ))}
      </nav>
      <div className="inner-service-list" data-reveal="stagger">
        {items.map(({ slug, title, description }) => (
          <section
            className="inner-panel"
            key={slug}
            id={slug}
            tabIndex={-1}
            aria-labelledby={`${slug}-title`}
          >
            <RevealHeading as="h2" id={`${slug}-title`} text={title} />
            <p data-reveal="text">{description}</p>
          </section>
        ))}
      </div>
      <PageCta />
    </InnerPage>
  );
}
