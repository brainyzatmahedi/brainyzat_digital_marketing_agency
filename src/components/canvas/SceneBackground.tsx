"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { useCapabilities } from "@/lib/useCapabilities";
import { useSceneStore } from "@/store/sceneStore";
import { useSceneScroll } from "./useSceneScroll";

const SceneCanvas = dynamic(() => import("./SceneCanvas"), { ssr: false });

export function SceneBackground() {
  const webgl2 = useCapabilities();
  const gradient = useRef<HTMLDivElement>(null);
  useSceneScroll();

  useEffect(() => {
    const style = gradient.current?.style;
    if (!style) return;
    let pending: ReturnType<typeof setTimeout> | undefined;

    const applyTheme = () => {
      pending = undefined;
      const { a, b } = useSceneStore.getState().target.theme;
      style.setProperty("--scene-a", a);
      style.setProperty("--scene-b", b);
    };

    applyTheme();
    const unsubscribe = useSceneStore.subscribe(({ target }, previous) => {
      if (target.theme === previous.target.theme || pending !== undefined)
        return;
      pending = setTimeout(applyTheme, 100);
    });

    return () => {
      unsubscribe();
      clearTimeout(pending);
    };
  }, []);

  return (
    <>
      <div ref={gradient} className="scene-gradient" aria-hidden="true" />
      {webgl2 && <SceneCanvas />}
    </>
  );
}
