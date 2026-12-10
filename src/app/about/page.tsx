import { InnerPage } from "@/components/InnerPage";
import { PageCta } from "@/components/PageCta";
import { RevealHeading } from "@/components/RevealHeading";
import { homepage } from "@/content/home";
import { inner } from "@/content/inner";
import { stats } from "@/content/stats";

const { title, description, approach, summary, disciplines, expertise } =
  inner.about;
export const metadata = { title, description };

export default function AboutPage() {
  return (
    <InnerPage {...metadata}>
      <div className="inner-about-grid" data-reveal="stagger">
        <section className="inner-panel">
          <RevealHeading as="h2" text={approach} />
          <p data-reveal="text">{summary}</p>
        </section>
        <section className="inner-panel">
          <RevealHeading as="h2" text={disciplines} />
          <p data-reveal="text">{expertise}</p>
        </section>
      </div>
      <dl className="result-grid" data-reveal="stagger">
        {Object.values(stats).map(({ label, value, suffix }) => (
          <div className="result-card" key={label}>
            <dt>{label}</dt>
            <dd>
              {value}
              {suffix}
            </dd>
          </div>
        ))}
      </dl>
      <ul
        className="credentials"
        data-reveal="stagger"
        aria-label={homepage.results.credentialsLabel}
      >
        {homepage.results.credentials.map((credential) => (
          <li key={credential}>{credential}</li>
        ))}
      </ul>
      <PageCta />
    </InnerPage>
  );
}
