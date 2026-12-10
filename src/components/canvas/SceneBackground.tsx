"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { useCapabilities } from "@/lib/useCapabilities";
import { useSceneScroll } from "./useSceneScroll";

const SceneCanvas = dynamic(() => import("./SceneCanvas"), { ssr: false });

export function SceneBackground() {
  const webgl2 = useCapabilities();
  const gradient = useRef<HTMLDivElement>(null);
  useSceneScroll();

  return (
    <>
      <div ref={gradient} className="scene-gradient" aria-hidden="true" />
      {webgl2 && <SceneCanvas gradient={gradient} />}
    </>
  );
}
