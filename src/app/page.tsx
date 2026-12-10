import Link from "next/link";
import { PostCards } from "@/components/PostCards";
import { RevealHeading } from "@/components/RevealHeading";
import { Capabilities } from "@/components/sections/Capabilities";
import { ClientMarquee } from "@/components/sections/ClientMarquee";
import { Process } from "@/components/sections/Process";
import { ResultCount } from "@/components/sections/ResultCount";
import { TestimonialCarousel } from "@/components/sections/TestimonialCarousel";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { clients } from "@/content/clients";
import { homepage } from "@/content/home";
import { contact } from "@/content/site";
import { stats } from "@/content/stats";
import { findClientLogo } from "@/lib/brand";
import { getPosts } from "@/lib/posts";
import "./capabilities.css";

export default function Home() {
  const { hero, about, social, blog, cta } = homepage;
  const logos = clients.map(({ name, slug }) => ({
    name,
    src: findClientLogo(slug),
  }));

  return (
    <main id="main-content" className="home" tabIndex={-1}>
      <section
        className="scene home-hero"
        tabIndex={-1}
        data-scene="hero"
        id="hero"
        aria-labelledby="hero-title"
      >
        <Container className="hero-layout">
          <div className="hero-copy" data-hero-intro>
            <RevealHeading as="h1" id="hero-title" text={hero.lead} emphasis={hero.emphasis} />
            <p data-reveal="text">{hero.supporting}</p>
            <div className="home-actions">
              <Button href={hero.primary.href}>{hero.primary.label}</Button>
              <a className="home-link" href={hero.secondary.href}>
                {hero.secondary.label}
                <span aria-hidden="true">↗</span>
              </a>
            </div>
          </div>
          <a className="scroll-cue" href="#about">
            {hero.scroll}
            <span aria-hidden="true">↓</span>
          </a>
        </Container>
      </section>

      <section
        className="scene home-section"
        tabIndex={-1}
        data-scene="about"
        id="about"
        aria-labelledby="about-title"
      >
        <Container>
          <div className="section-copy">
            <p className="home-label" data-reveal="text">{about.label}</p>
            <RevealHeading as="h2" id="about-title" text={about.title} />
            <p data-reveal="text">{about.summary}</p>
            <dl className="proof-chips" data-reveal="stagger">
              {[stats.years, stats.customers].map(
                ({ label, value, suffix }) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>
                      {value}
                      {suffix}
                    </dd>
                  </div>
                ),
              )}
            </dl>
            <Link className="home-link" href={about.link.href}>
              {about.link.label}
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </Container>
      </section>

      <Capabilities />
      <Process />

      <section
        className="scene home-section"
        tabIndex={-1}
        data-scene="results"
        id="results"
        aria-labelledby="results-title"
      >
        <Container>
          <div className="section-copy">
            <p className="home-label" data-reveal="text">{homepage.results.label}</p>
            <RevealHeading as="h2" id="results-title" text={homepage.results.title} />
          </div>
          <dl className="result-grid" data-reveal="stagger">
            {Object.values(stats).map(({ label, value, suffix }) => (
              <div className="result-card" key={label}>
                <dt>{label}</dt>
                <dd>
                  <ResultCount value={value} suffix={suffix} />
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
        </Container>
      </section>

      <section
        className="scene home-section"
        tabIndex={-1}
        data-scene="social"
        id="clients"
        aria-labelledby="social-title"
      >
        <Container>
          <div className="section-copy">
            <p className="home-label" data-reveal="text">{social.label}</p>
            <RevealHeading as="h2" id="social-title" text={social.title} />
          </div>
          <ClientMarquee logos={logos} />
          <TestimonialCarousel />
        </Container>
      </section>

      <section
        className="scene home-section"
        tabIndex={-1}
        data-scene="blog"
        id="blog"
        aria-labelledby="blog-title"
      >
        <Container>
          <div className="section-copy">
            <p className="home-label" data-reveal="text">{blog.label}</p>
            <RevealHeading as="h2" id="blog-title" text={blog.title} />
          </div>
          <PostCards posts={getPosts()} />
          <Link className="home-link backed-link" href={blog.link.href}>
            {blog.link.label}
            <span aria-hidden="true">↗</span>
          </Link>
        </Container>
      </section>

      <section
        className="scene home-section home-cta"
        tabIndex={-1}
        data-scene="cta"
        id="contact"
        aria-labelledby="contact-title"
      >
        <Container className="cta-layout">
          <div className="cta-copy">
            <RevealHeading as="h2" id="contact-title" text={cta.title} />
            <p className="cta-wordmark" data-reveal="text">{cta.wordmark}</p>
            <div className="home-actions" data-reveal="stagger">
              <Link className="button button--primary" href={cta.button.href}>
                {cta.button.label}
              </Link>
              <a className="home-link" href={`mailto:${contact.email}`}>
                {contact.email}
              </a>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
