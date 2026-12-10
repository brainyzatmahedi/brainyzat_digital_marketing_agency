"use client";

import { PerformanceMonitor } from "@react-three/drei/core/PerformanceMonitor";
import { Stats } from "@react-three/drei/core/Stats";
import { Canvas, type CanvasProps } from "@react-three/fiber";
import { useSearchParams } from "next/navigation";
import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useSyncExternalStore,
  type RefObject,
} from "react";
import { isMotionPaused, useSceneStore } from "@/store/sceneStore";
import { HeroScene } from "./HeroScene";
import { SceneMetrics } from "./SceneMetrics";
import { SceneMotion } from "./SceneMotion";
import { useAdaptiveQuality } from "./useAdaptiveQuality";

const highGl: CanvasProps["gl"] = {
  alpha: true,
  antialias: true,
  powerPreference: "high-performance",
};
const lowGl: CanvasProps["gl"] = { alpha: true, antialias: false };
const camera: CanvasProps["camera"] = { fov: 35, position: [0, 0, 6] };
const highDpr: [number, number] = [1, 2];
const performanceBounds = (): [number, number] => [45, 56];

const SceneLighting = lazy(() => import("./SceneLighting"));

function subscribeVisibility(listener: () => void) {
  document.addEventListener("visibilitychange", listener);
  return () => document.removeEventListener("visibilitychange", listener);
}

export default function SceneCanvas({
  gradient,
  hasHand,
  ready,
  onReady,
  onFailure,
}: {
  gradient: RefObject<HTMLDivElement | null>;
  hasHand: boolean;
  ready: boolean;
  onReady: () => void;
  onFailure: () => void;
}) {
  const searchParams = useSearchParams();
  const debug =
    process.env.NODE_ENV === "development" && searchParams.has("debug");
  const effects = useSceneStore((state) => state.effectsMode);
  const off = effects === "off";
  const renderMode = useSceneStore((state) => state.renderEffectsMode);
  const quality = useSceneStore((state) =>
    renderMode === "lite" ? "low" : state.quality,
  );
  const motionPaused = useSceneStore(isMotionPaused);
  const hidden = useSyncExternalStore(
    subscribeVisibility,
    () => document.hidden,
  );
  const output = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const { stage, onDecline, onIncline } = useAdaptiveQuality(
    quality,
    renderMode === "full",
  );

  useEffect(() => {
    const element = layer.current;
    element?.addEventListener("webglcontextlost", onFailure, true);
    return () => element?.removeEventListener("webglcontextlost", onFailure, true);
  }, [onFailure]);

  useEffect(() => {
    const element = layer.current;
    const sync = () => element?.toggleAttribute("data-page-top", window.scrollY < 32);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, []);

  useEffect(() => {
    const clamp = (value: number) => Math.max(-1, Math.min(1, value));
    const track = ({ clientX, clientY }: PointerEvent) => {
      const state = useSceneStore.getState();
      if (state.effectsMode === "off" || isMotionPaused(state)) return;
      useSceneStore.setState({
        pointer: {
          x: clamp((clientX / window.innerWidth) * 2 - 1),
          y: clamp(1 - (clientY / window.innerHeight) * 2),
        },
      });
    };
    window.addEventListener("pointermove", track, { passive: true });
    return () => window.removeEventListener("pointermove", track);
  }, []);

  return (
    <>
      <div
        ref={layer}
        className="scene-canvas"
        data-ready={ready}
        data-effects-off={off}
        data-motion-paused={motionPaused}
        aria-hidden="true"
      >
        <Canvas
          style={{ pointerEvents: "none" }}
          dpr={quality === "high" && stage === 0 ? highDpr : 1}
          gl={quality === "high" ? highGl : lowGl}
          camera={camera}
          onCreated={() => onReady()}
          frameloop={
            off || hidden ? "never" : motionPaused ? "demand" : "always"
          }
        >
          {quality === "high" && (
            <Suspense fallback={null}>
              <SceneLighting />
            </Suspense>
          )}
          <SceneMotion gradient={gradient} />
          <HeroScene quality={quality} stage={stage} hasHand={hasHand} />
          {ready && !hidden && !motionPaused && effects === "full" && (
            <PerformanceMonitor
              key={quality}
              bounds={performanceBounds}
              iterations={8}
              onDecline={onDecline}
              onIncline={onIncline}
            />
          )}
          {debug && !off && <SceneMetrics output={output} />}
        </Canvas>
      </div>
      {debug && !off && (
        <>
          <Stats className="scene-stats" />
          <div className="scene-metrics" ref={output}>
            Waiting for renderer metrics…
          </div>
        </>
      )}
    </>
  );
}
