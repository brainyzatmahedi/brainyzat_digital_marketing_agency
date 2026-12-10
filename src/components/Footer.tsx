import { contact, legalLinks, socialLinks } from "@/content/site";
import { Container } from "./ui/Container";
import { Wordmark } from "./Wordmark";

export function Footer({ logo }: { logo: string | null }) {
  return (
    <footer className="site-footer">
      <Container>
        <Wordmark logo={logo} />
        <div className="footer-grid">
          <div>
            <h2>Office</h2>
            <address>{contact.address}</address>
          </div>
          <div>
            <h2>Contact</h2>
            <a href={`tel:${contact.phone.replaceAll("-", "")}`}>
              {contact.phone}
            </a>
            <p>Email pending confirmation</p>
          </div>
          <div>
            <h2>Social</h2>
            {socialLinks.map(({ label, href }) => (
              <a key={label} href={href}>
                {label}
              </a>
            ))}
          </div>
          <nav aria-label="Legal">
            <h2>Legal</h2>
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
