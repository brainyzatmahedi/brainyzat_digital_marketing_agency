"use client";

import { useEffect, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

let registered = false;

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (!registered) {
      gsap.registerPlugin(ScrollTrigger);
      registered = true;
    }

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop: (() => void) | undefined;

    function syncMotionPreference() {
      stop?.();
      stop = undefined;
      if (motion.matches) return;

      const lenis = new Lenis({ autoRaf: false });
      const unsubscribe = lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);

      gsap.ticker.lagSmoothing(0);
      gsap.ticker.add(tick);

      stop = () => {
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33);
        unsubscribe();
        lenis.destroy();
      };
    }

    syncMotionPreference();
    motion.addEventListener("change", syncMotionPreference);

    return () => {
      motion.removeEventListener("change", syncMotionPreference);
      stop?.();
    };
  }, []);

  return children;
}
