"use client";

import type gsap from "gsap";
import { useEffect, useRef } from "react";
import { isMotionPaused, useSceneStore } from "@/store/sceneStore";

export function ResultCount({
  value,
  suffix,
}: {
  value: number;
  suffix: string;
}) {
  const number = useRef<HTMLSpanElement>(null);
  const finalValue = `${value.toLocaleString()}${suffix}`;

  useEffect(() => {
    const output = number.current;
    if (!output || typeof IntersectionObserver !== "function") return;
    let active = true;

    let tween: gsap.core.Tween | undefined;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const paused = () => motion.matches || isMotionPaused(useSceneStore.getState());
    if (paused()) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (paused()) return;

        void import("gsap").then(({ default: gsap }) => {
          if (!active || paused()) return;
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
      if (!paused()) return;
      active = false;
      observer.disconnect();
      tween?.kill();
      output.textContent = finalValue;
    };

    motion.addEventListener("change", finish);
    const unsubscribe = useSceneStore.subscribe((state, previous) => {
      if (isMotionPaused(state) && !isMotionPaused(previous)) finish();
    });
    observer.observe(output);
    return () => {
      active = false;
      observer.disconnect();
      motion.removeEventListener("change", finish);
      unsubscribe();
      tween?.kill();
    };
  }, [value, suffix, finalValue]);

  return (
    <>
      <span ref={number} aria-hidden="true">
        {finalValue}
      </span>
      <span className="sr-only">{finalValue}</span>
    </>
  );
}
