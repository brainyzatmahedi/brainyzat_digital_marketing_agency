import { contact, legalLinks, shellCopy, socialLinks } from "@/content/site";
import { Container } from "./ui/Container";
import { Wordmark } from "./Wordmark";

export function Footer({ logo }: { logo: string | null }) {
  return (
    <footer className="site-footer">
      <Container>
        <Wordmark logo={logo} />
        <div className="footer-grid">
          <div>
            <h2>{shellCopy.office}</h2>
            <address>{contact.address}</address>
          </div>
          <div>
            <h2>{shellCopy.contact}</h2>
            <a href={`tel:${contact.phone.replaceAll("-", "")}`}>
              {contact.phone}
            </a>
            <a href={`mailto:${contact.email}`}>{contact.email}</a>
          </div>
          <div>
            <h2>{shellCopy.social}</h2>
            {socialLinks.map(({ label, href }) => (
              <a key={label} href={href}>
                {label}
              </a>
            ))}
          </div>
          <nav aria-label={shellCopy.legal}>
            <h2>{shellCopy.legal}</h2>
            {legalLinks.map(({ label, href }) => (
              <a key={label} href={href}>
                {label}
              </a>
            ))}
          </nav>
        </div>
      </Container>
    </footer>
  );
}
