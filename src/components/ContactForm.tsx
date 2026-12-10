"use client";

import { useRef, useState, type SubmitEvent } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { contactForm } from "@/content/contact";
import { pillarOrder, services } from "@/content/services";
import {
  contactSchema,
  type ContactFieldErrors,
  type ContactInput,
  type ContactResponse,
} from "@/lib/contactSchema";

const textFields = [
  { name: "name", type: "text", autoComplete: "name", maxLength: 100 },
  { name: "email", type: "email", autoComplete: "email", maxLength: 254 },
  { name: "phone", type: "tel", autoComplete: "tel", maxLength: 30 },
] as const;

const fieldOrder = ["name", "email", "phone", "service", "message"] as const;
type Field = (typeof fieldOrder)[number];

export function ContactForm() {
  const [fields, setFields] = useState<ContactFieldErrors>({});
  const [feedback, setFeedback] = useState<{
    state: "idle" | "sending" | "success" | "error";
    message: string;
  }>({ state: "idle", message: "" });
  const pending = useRef(false);

  function showErrors(
    form: HTMLFormElement,
    next: ContactFieldErrors,
    message: string,
  ) {
    setFields(next);
    setFeedback({ state: "error", message });
    const first = fieldOrder.find((field) => next[field]?.length);
    if (first) {
      requestAnimationFrame(() => {
        const control = form.elements.namedItem(first);
        if (control instanceof HTMLElement) control.focus();
      });
    }
  }

  function fieldProps(name: Field) {
    return {
      id: `contact-${name}`,
      name,
      "aria-invalid": Boolean(fields[name]?.length) || undefined,
      "aria-describedby": fields[name]?.length
        ? `contact-${name}-error`
        : undefined,
    };
  }

  function fieldError(name: keyof ContactInput) {
    return fields[name]?.length ? (
      <p className="contact-field-error" id={`contact-${name}-error`}>
        {fields[name][0]}
      </p>
    ) : null;
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const form = event.currentTarget;
    const result = contactSchema.safeParse(
      Object.fromEntries(new FormData(form)),
    );

    if (!result.success) {
      showErrors(
        form,
        z.flattenError(result.error).fieldErrors,
        contactForm.invalid,
      );
      return;
    }

    pending.current = true;
    setFields({});
    setFeedback({ state: "sending", message: contactForm.sending });
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.data),
      });
      const body: ContactResponse = await response.json();
      if (response.ok && body.ok) {
        form.reset();
        setFeedback({ state: "success", message: contactForm.success });
      } else {
        showErrors(
          form,
          body.ok ? {} : (body.fields ?? {}),
          body.ok ? contactForm.unavailable : body.error,
        );
      }
    } catch {
      showErrors(form, {}, contactForm.unavailable);
    } finally {
      pending.current = false;
    }
  }

  return (
    <form className="inner-panel contact-form" onSubmit={submit} noValidate>
      <div className="contact-fields" aria-busy={feedback.state === "sending"}>
        {textFields.map(({ name, ...input }) => (
          <div className="contact-field" key={name}>
            <label htmlFor={`contact-${name}`}>
              {contactForm.fields[name]}
            </label>
            <input
              {...fieldProps(name)}
              {...input}
              required={name !== "phone"}
            />
            {fieldError(name)}
          </div>
        ))}
        <div className="contact-field">
          <label htmlFor="contact-service">{contactForm.fields.service}</label>
          <select {...fieldProps("service")} defaultValue="" required>
            <option value="" disabled>
              {contactForm.chooseService}
            </option>
            {pillarOrder.map((pillar) => (
              <optgroup key={pillar} label={services[pillar].title}>
                {services[pillar].items.map(({ slug, title }) => (
                  <option value={slug} key={slug}>
                    {title}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          {fieldError("service")}
        </div>
        <div className="contact-field contact-message">
          <label htmlFor="contact-message">{contactForm.fields.message}</label>
          <textarea
            {...fieldProps("message")}
            rows={6}
            maxLength={3000}
            required
          />
          {fieldError("message")}
        </div>
        <div hidden aria-hidden="true">
          <label htmlFor="contact-website">{contactForm.fields.website}</label>
          <input
            id="contact-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>
        <Button
          className="contact-submit"
          type="submit"
          disabled={feedback.state === "sending"}
        >
          {feedback.state === "sending"
            ? contactForm.sending
            : contactForm.submit}
        </Button>
      </div>
      <p className="contact-feedback" role="status">
        {feedback.state === "error" ? "" : feedback.message}
      </p>
      <p className="contact-feedback contact-field-error" role="alert">
        {feedback.state === "error" ? feedback.message : ""}
      </p>
    </form>
  );
}
