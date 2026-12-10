import { z } from "zod";
import { pillarOrder, services } from "@/content/services";

const serviceSlugs = new Set<string>(
  pillarOrder.flatMap((pillar) =>
    services[pillar].items.map(({ slug }) => slug),
  ),
);

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter your name.")
    .max(100, "Keep your name under 101 characters."),
  email: z
    .string()
    .trim()
    .max(254)
    .pipe(z.email({ error: "Enter a valid email address." })),
  phone: z
    .string()
    .trim()
    .refine(
      (value) =>
        value === "" ||
        (/^[+\d(). -]{7,30}$/.test(value) &&
          value.replace(/\D/g, "").length >= 7),
      "Enter a valid phone number or leave it blank.",
    )
    .optional(),
  service: z
    .string()
    .refine((value) => serviceSlugs.has(value), "Choose a service."),
  message: z
    .string()
    .trim()
    .min(10, "Please write at least 10 characters.")
    .max(3000, "Keep your message under 3,001 characters."),
  website: z.string().max(250).optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactFieldErrors = Partial<Record<keyof ContactInput, string[]>>;
export type ContactResponse =
  { ok: true } | { ok: false; error: string; fields?: ContactFieldErrors };
