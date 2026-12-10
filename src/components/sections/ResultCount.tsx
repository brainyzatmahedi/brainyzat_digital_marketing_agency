"use client";

import type gsap from "gsap";
import { useEffect, useRef } from "react";

export function ResultCount({
  value,
  suffix,
}: {
  value: number;
  suffix: string;
}) {
  const number = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const output = number.current;
    if (!output) return;
    let active = true;

    let tween: gsap.core.Tween | undefined;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (motion.matches) return;

        void import("gsap").then(({ default: gsap }) => {
          if (!active || motion.matches) return;
          const counter = { value: 0 };
          output.textContent = `0${suffix}`;
          tween = gsap.to(counter, {
            value,
            duration: 1,
            ease: "power2.out",
            onUpdate: () => {
              output.textContent = `${Math.round(counter.value).toLocaleString()}${suffix}`;
            },
          });
        });
      },
      { threshold: 0.35 },
    );
    const finish = () => {
      if (!motion.matches) return;
      tween?.kill();
      output.textContent = `${value.toLocaleString()}${suffix}`;
    };

    motion.addEventListener("change", finish);
    observer.observe(output);
    return () => {
      active = false;
      observer.disconnect();
      motion.removeEventListener("change", finish);
      tween?.kill();
    };
  }, [value, suffix]);

  const finalValue = `${value.toLocaleString()}${suffix}`;
  return (
    <>
      <span ref={number} aria-hidden="true">
        {finalValue}
      </span>
      <span className="sr-only">{finalValue}</span>
    </>
  );
}
