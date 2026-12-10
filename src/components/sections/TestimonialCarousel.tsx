"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/Button";
import { testimonials } from "@/content/clients";
import { homepage } from "@/content/home";
import { useSceneStore } from "@/store/sceneStore";

export function TestimonialCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const reducedMotion = useSceneStore((state) => state.reducedMotion);
  const autoplay = !paused && !hovered && !focused && !reducedMotion;
  const labels = homepage.social.testimonials;
  const { quote, name, role, company } = testimonials[index];

  function move(direction: number) {
    setIndex(
      (current) =>
        (current + direction + testimonials.length) % testimonials.length,
    );
  }

  useEffect(() => {
    if (!autoplay) return;
    const timer = window.setTimeout(() => move(1), 8000);
    return () => window.clearTimeout(timer);
  }, [autoplay, index]);

  function handleArrow(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    move(event.key === "ArrowLeft" ? -1 : 1);
  }

  return (
    <section
      className="testimonial-card"
      data-reveal="text"
      aria-label={labels.label}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false);
      }}
    >
      <div
        className="testimonial-content"
        aria-live={autoplay ? "off" : "polite"}
      >
        <figure>
          <blockquote>
            <p>“{quote}”</p>
          </blockquote>
          <figcaption>
            <strong>{name}</strong>
            <span>
              {role}, {company}
            </span>
          </figcaption>
        </figure>
      </div>
      <div className="testimonial-controls">
        <Button
          variant="ghost"
          onClick={() => move(-1)}
          onKeyDown={handleArrow}
        >
          {labels.previous}
        </Button>
        <Button variant="ghost" onClick={() => move(1)} onKeyDown={handleArrow}>
          {labels.next}
        </Button>
        {!reducedMotion && (
          <button
            className="text-control"
            type="button"
            onClick={() => setPaused(!paused)}
          >
            {paused ? labels.play : labels.pause}
          </button>
        )}
      </div>
    </section>
  );
}
