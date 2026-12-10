"use client";

import { Environment, Lightformer, Stats } from "@react-three/drei";
import { Canvas, type CanvasProps } from "@react-three/fiber";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore, type RefObject } from "react";
import { useSceneStore } from "@/store/sceneStore";
import { HeroScene } from "./HeroScene";
import { SceneDevPanel } from "./SceneDevPanel";
import { SceneMetrics } from "./SceneMetrics";
import { SceneMotion } from "./SceneMotion";

const gl: CanvasProps["gl"] = {
  alpha: true,
  antialias: true,
  powerPreference: "high-performance",
};
const camera: CanvasProps["camera"] = { fov: 35, position: [0, 0, 6] };
const highDpr: [number, number] = [1, 2];

const lighting = (
  <Environment frames={1} resolution={128}>
    <Lightformer position={[1, 3, 4]} scale={[6, 4]} intensity={3} />
    <Lightformer
      position={[-3, 1, 0]}
      scale={[1, 5]}
      color="#8b5cff"
      intensity={4}
    />
    <Lightformer
      position={[3, -1, -2]}
      scale={[1, 5]}
      color="#22d3c5"
      intensity={3}
    />
  </Environment>
);

function subscribeVisibility(listener: () => void) {
  document.addEventListener("visibilitychange", listener);
  return () => document.removeEventListener("visibilitychange", listener);
}

export default function SceneCanvas({
  gradient,
}: {
  gradient: RefObject<HTMLDivElement | null>;
}) {
  const debug = useSearchParams().has("debug");
  const quality = useSceneStore((state) => state.quality);
  const reducedMotion = useSceneStore((state) => state.reducedMotion);
  const hidden = useSyncExternalStore(
    subscribeVisibility,
    () => document.hidden,
  );
  const output = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const clamp = (value: number) => Math.max(-1, Math.min(1, value));
    const track = ({ clientX, clientY }: PointerEvent) => {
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
      <div className="scene-canvas" aria-hidden="true">
        <Canvas
          dpr={quality === "high" ? highDpr : 1}
          gl={gl}
          camera={camera}
          frameloop={hidden ? "never" : reducedMotion ? "demand" : "always"}
        >
          {lighting}
          <SceneMotion gradient={gradient} />
          <HeroScene quality={quality} />
          {debug && <SceneMetrics output={output} />}
        </Canvas>
      </div>
      {debug && (
        <>
          <Stats className="scene-stats" />
          <div className="scene-metrics" ref={output}>
            Waiting for renderer metrics…
          </div>
          <SceneDevPanel />
        </>
      )}
    </>
  );
}
