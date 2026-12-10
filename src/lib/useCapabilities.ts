"use client";

import { useEffect } from "react";
import { useSceneStore } from "@/store/sceneStore";
import { detectCapabilities, supportsWebGL2 } from "./capabilities";

export function useCapabilities() {
  const webgl2 = useSceneStore((state) => state.capabilities?.webgl2 ?? null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = window.matchMedia("(pointer: coarse)");
    const supported = supportsWebGL2();
    const html = document.documentElement;

    function sync() {
      const capabilities = detectCapabilities(
        supported,
        motion.matches,
        pointer.matches,
      );

      const { webgl2, reducedMotion, quality } = capabilities;
      useSceneStore.setState({ capabilities, reducedMotion, quality });
      html.classList.toggle("no-webgl", !webgl2);
    }

    sync();
    motion.addEventListener("change", sync);
    pointer.addEventListener("change", sync);

    return () => {
      motion.removeEventListener("change", sync);
      pointer.removeEventListener("change", sync);
      html.classList.remove("no-webgl");
    };
  }, []);

  return webgl2;
}
