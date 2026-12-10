"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useSceneStore } from "@/store/sceneStore";

export function useSceneScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>("[data-scene]");
    let frame: number | undefined;

    function update() {
      frame = undefined;
      const { innerHeight, scrollY } = window;
      const maxScroll = document.documentElement.scrollHeight - innerHeight;
      const progress =
        maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
      let sectionId: string | null = null;

      for (const section of sections) {
        if (section.getBoundingClientRect().top > innerHeight / 2) break;
        sectionId = section.dataset.scene ?? null;
      }

      const previous = useSceneStore.getState();
      if (progress !== previous.progress || sectionId !== previous.sectionId) {
        useSceneStore.setState({ progress, sectionId });
      }
    }

    function scheduleUpdate() {
      frame ??= requestAnimationFrame(update);
    }

    scheduleUpdate();
    const observer = new ResizeObserver(scheduleUpdate);
    observer.observe(document.body);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (frame !== undefined) cancelAnimationFrame(frame);
    };
  }, [pathname]);
}
