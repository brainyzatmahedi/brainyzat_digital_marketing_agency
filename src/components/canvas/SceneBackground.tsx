"use client";

import dynamic from "next/dynamic";
import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { afterPageIdle } from "@/lib/afterPageIdle";
import { useCapabilities } from "@/lib/useCapabilities";
import { useExperiencePreferences } from "@/lib/useExperiencePreferences";
import { useSceneStore } from "@/store/sceneStore";
import { SceneDeveloperControls } from "./SceneDevPanel";
import { CanvasBoundary } from "./CanvasBoundary";

const SceneCanvas = dynamic(() => import("./SceneCanvas"), { ssr: false });

export function SceneBackground({ hasHand }: { hasHand: boolean }) {
  useExperiencePreferences();
  const [idle, setIdle] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const webgl2 = useCapabilities(idle);
  const effectsMode = useSceneStore((state) => state.effectsMode);
  const gradient = useRef<HTMLDivElement>(null);
  const onReady = useCallback(() => setReady(true), []);
  const onFailure = useCallback(() => setFailed(true), []);

  useEffect(() => afterPageIdle(() => setIdle(true)), []);

  useLayoutEffect(() => {
    const style = gradient.current?.style;
    if (!style || (ready && !failed && effectsMode !== "off")) return;

    const apply = () => {
      const { theme } = useSceneStore.getState().target;
      style.setProperty("--scene-base-a", theme.a);
      style.setProperty("--scene-base-b", theme.b);
    };
    apply();
    return useSceneStore.subscribe((state, previous) => {
      if (state.target.theme !== previous.target.theme) apply();
    });
  }, [effectsMode, failed, ready]);

  return (
    <>
      <div ref={gradient} className="scene-gradient" aria-hidden="true" />
      {idle && webgl2 && !failed && (
        <CanvasBoundary onFailure={onFailure}>
          <SceneCanvas
            gradient={gradient}
            hasHand={hasHand}
            ready={ready}
            onReady={onReady}
            onFailure={onFailure}
          />
        </CanvasBoundary>
      )}
      {process.env.NODE_ENV === "development" && (
        <Suspense fallback={null}>
          <SceneDeveloperControls />
        </Suspense>
      )}
    </>
  );
}
