"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { getSceneTarget, isSceneId } from "@/content/sceneMap";
import { isMotionPaused, useSceneStore } from "@/store/sceneStore";

function onScrollIntent(start: () => void) {
  const controller = new AbortController();
  const options = { passive: true, signal: controller.signal };
  function activate() {
    controller.abort();
    start();
  }
  for (const event of ["scroll", "wheel", "touchstart", "pointerdown", "keydown"])
    window.addEventListener(event, activate, options);

  return () => controller.abort();
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const smooth = useSceneStore(
    (state) => state.experienceReady && !isMotionPaused(state),
  );

  useEffect(() => {
    let active = true;
    let cleanup: (() => void) | undefined;
    const firstScene =
      document.querySelector<HTMLElement>("[data-scene]")?.dataset.scene;
    const sectionId = isSceneId(firstScene) ? firstScene : "calm";
    const mobile = window.matchMedia("(width < 768px), (pointer: coarse)");
    function setInitialScene() {
      useSceneStore.setState({
        sectionId,
        activeService: null,
        hoveredService: null,
        progress: 0,
        target: getSceneTarget(sectionId, mobile.matches),
      });
    }
    setInitialScene();
    mobile.addEventListener("change", setInitialScene);

    function start() {
      mobile.removeEventListener("change", setInitialScene);
      void import("@/lib/scrollDirector").then(({ startScrollDirector }) => {
        if (active) cleanup = startScrollDirector();
      });
    }
    const cancel = onScrollIntent(start);
    if (window.scrollY > 0) {
      cancel();
      start();
    }
    return () => {
      active = false;
      cancel();
      mobile.removeEventListener("change", setInitialScene);
      cleanup?.();
    };
  }, [pathname]);

  useEffect(() => {
    if (!smooth) return;
    let active = true;
    let cleanup: (() => void) | undefined;
    const cancel = onScrollIntent(() => {
      void import("@/lib/smoothScroll").then(({ startSmoothScroll }) => {
        if (active) cleanup = startSmoothScroll();
      });
    });
    return () => {
      active = false;
      cancel();
      cleanup?.();
    };
  }, [smooth]);

  return children;
}
