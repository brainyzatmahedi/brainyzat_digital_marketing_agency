import { InnerPage } from "@/components/InnerPage";
import { PageCta } from "@/components/PageCta";
import { homepage } from "@/content/home";
import { inner } from "@/content/inner";
import { stats } from "@/content/stats";

const { title, description, approach, summary, disciplines, expertise } =
  inner.about;
export const metadata = { title, description };

export default function AboutPage() {
  return (
    <InnerPage {...metadata}>
      <div className="inner-about-grid">
        <section className="inner-panel">
          <h2>{approach}</h2>
          <p>{summary}</p>
        </section>
        <section className="inner-panel">
          <h2>{disciplines}</h2>
          <p>{expertise}</p>
        </section>
      </div>
      <dl className="result-grid">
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
