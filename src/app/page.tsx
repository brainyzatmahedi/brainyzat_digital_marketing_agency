import Link from "next/link";
import { PostCards } from "@/components/PostCards";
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
          <div className="home-scrim hero-copy">
            <h1 id="hero-title">
              {hero.lead} <span>{hero.emphasis}</span>
            </h1>
            <p>{hero.supporting}</p>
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
          <div className="home-scrim section-copy">
            <p className="home-label">{about.label}</p>
            <h2 id="about-title">{about.title}</h2>
            <p>{about.summary}</p>
            <dl className="proof-chips">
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
          <div className="home-scrim section-copy">
            <p className="home-label">{homepage.results.label}</p>
            <h2 id="results-title">{homepage.results.title}</h2>
          </div>
          <dl className="result-grid">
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
          <div className="home-scrim section-copy">
            <p className="home-label">{social.label}</p>
            <h2 id="social-title">{social.title}</h2>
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
          <div className="home-scrim section-copy">
            <p className="home-label">{blog.label}</p>
            <h2 id="blog-title">{blog.title}</h2>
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
          <div className="home-scrim cta-copy">
            <h2 id="contact-title">{cta.title}</h2>
            <p className="cta-wordmark">{cta.wordmark}</p>
            <div className="home-actions">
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
