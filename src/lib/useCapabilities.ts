"use client";

import { useEffect, useRef } from "react";
import { useSceneStore } from "@/store/sceneStore";
import { detectCapabilities, supportsWebGL2 } from "./capabilities";

export function useCapabilities(idle: boolean) {
  const webgl2 = useSceneStore((state) => state.capabilities?.webgl2 ?? null);
  const shouldProbe = useSceneStore(
    (state) => idle && state.experienceReady && state.effectsMode !== "off",
  );
  const supported = useRef<boolean | null>(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = window.matchMedia("(pointer: coarse)");
    const html = document.documentElement;
    if (shouldProbe && supported.current === null)
      supported.current = supportsWebGL2();

    function sync() {
      if (supported.current !== null)
        html.classList.toggle("no-webgl", !supported.current);
      if (!shouldProbe || supported.current === null) {
        useSceneStore.setState({ reducedMotion: motion.matches });
        return;
      }
      const capabilities = detectCapabilities(
        supported.current,
        motion.matches,
        pointer.matches,
      );

      const { reducedMotion, quality } = capabilities;
      useSceneStore.setState({ capabilities, reducedMotion, quality });
    }

    sync();
    motion.addEventListener("change", sync);
    pointer.addEventListener("change", sync);

    return () => {
      motion.removeEventListener("change", sync);
      pointer.removeEventListener("change", sync);
      html.classList.remove("no-webgl");
    };
  }, [shouldProbe]);

  return webgl2;
}
