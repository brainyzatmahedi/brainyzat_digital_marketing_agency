import { ContactForm } from "@/components/ContactForm";
import { InnerPage } from "@/components/InnerPage";
import { inner } from "@/content/inner";
import { contact, shellCopy } from "@/content/site";

export const metadata = {
  title: inner.contact.title,
  description: inner.contact.description,
};

export default function ContactPage() {
  return (
    <InnerPage {...metadata}>
      <div className="contact-layout">
        <ContactForm />
        <aside className="inner-panel contact-details">
          <h2>{shellCopy.office}</h2>
          <address>{contact.address}</address>
          <a
            className="home-link"
            href={`tel:${contact.phone.replaceAll("-", "")}`}
          >
            {contact.phone}
          </a>
          <a className="home-link" href={`mailto:${contact.email}`}>
            {contact.email}
          </a>
        </aside>
      </div>
    </InnerPage>
  );
}
