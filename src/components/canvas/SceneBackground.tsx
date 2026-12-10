"use client";

import dynamic from "next/dynamic";
import { Suspense, useLayoutEffect, useRef } from "react";
import { useCapabilities } from "@/lib/useCapabilities";
import { useExperiencePreferences } from "@/lib/useExperiencePreferences";
import { useSceneStore } from "@/store/sceneStore";
import { SceneDeveloperControls } from "./SceneDevPanel";

const SceneCanvas = dynamic(() => import("./SceneCanvas"), { ssr: false });

export function SceneBackground() {
  useExperiencePreferences();
  const webgl2 = useCapabilities();
  const effectsMode = useSceneStore((state) => state.effectsMode);
  const gradient = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const style = gradient.current?.style;
    if (!style || (webgl2 && effectsMode !== "off")) return;

    const apply = () => {
      const { theme } = useSceneStore.getState().target;
      style.setProperty("--scene-base-a", theme.a);
      style.setProperty("--scene-base-b", theme.b);
    };
    apply();
    return useSceneStore.subscribe((state, previous) => {
      if (state.target.theme !== previous.target.theme) apply();
    });
  }, [effectsMode, webgl2]);

  return (
    <>
      <div ref={gradient} className="scene-gradient" aria-hidden="true" />
      {webgl2 && <SceneCanvas gradient={gradient} />}
      {process.env.NODE_ENV === "development" && (
        <Suspense fallback={null}>
          <SceneDeveloperControls />
        </Suspense>
      )}
    </>
  );
}
