import { brandName, contact } from "@/content/site";
import type { ContactInput } from "@/lib/contactSchema";

export async function notifyLead(lead: ContactInput, id: string) {
  const token = process.env.RESEND_API_KEY;
  const recipient = process.env.CONTACT_TO_EMAIL;
  if (!token || !recipient) return;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `contact-lead/${id}`,
      },
      body: JSON.stringify({
        from: `${brandName} Website <${contact.email}>`,
        to: [recipient],
        reply_to: lead.email,
        subject: "New BrainyZat website enquiry",
        text: [
          lead.name,
          lead.email,
          lead.phone,
          lead.service,
          "",
          lead.message,
        ].join("\n"),
      }),
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok)
      console.warn("Contact notification was rejected by Resend.");
  } catch {
    console.warn("Contact notification could not be sent.");
  }
}
