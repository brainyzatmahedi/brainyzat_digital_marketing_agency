import Link from "next/link";
import { InnerPage } from "@/components/InnerPage";
import { PageCta } from "@/components/PageCta";
import { inner } from "@/content/inner";
import { pillarOrder, services } from "@/content/services";

export const metadata = {
  title: inner.services.title,
  description: inner.services.description,
};

export default function ServicesPage() {
  return (
    <InnerPage {...metadata}>
      <div className="inner-card-grid">
        {pillarOrder.map((pillar) => {
          const { title, intro, items } = services[pillar];
          return (
            <section className="inner-panel inner-pillar" key={pillar}>
              <h2>{title}</h2>
              <p>{intro}</p>
              <ul>
                {items.map(({ slug, title }) => (
                  <li key={slug}>{title}</li>
                ))}
              </ul>
              <Link className="home-link" href={`/services/${pillar}`}>
                {inner.services.explore} {title}
                <span aria-hidden="true">↗</span>
              </Link>
            </section>
          );
        })}
      </div>
      <PageCta />
    </InnerPage>
  );
}
