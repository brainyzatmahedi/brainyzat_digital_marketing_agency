"use client";

import { useLayoutEffect } from "react";
import {
  applyExperienceTheme,
  readExperience,
  writeExperience,
} from "@/lib/experiencePreferences";
import { useSceneStore } from "@/store/sceneStore";

export function useExperiencePreferences() {
  useLayoutEffect(() => {
    const preferences = readExperience();
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    applyExperienceTheme(preferences.themePreset);
    useSceneStore.setState({
      themePreset: preferences.themePreset,
      effectsMode: preferences.effectsMode,
      renderEffectsMode: preferences.effectsMode === "lite" ? "lite" : "full",
      motionFollowsSystem: preferences.motionPaused === undefined,
      motionPaused: preferences.motionPaused ?? motion.matches,
      experienceReady: true,
    });

    function syncSystemMotion() {
      if (useSceneStore.getState().motionFollowsSystem) {
        useSceneStore.setState({ motionPaused: motion.matches });
      }
    }

    const unsubscribe = useSceneStore.subscribe((state, previous) => {
      const { themePreset, effectsMode, motionPaused, motionFollowsSystem } =
        state;
      const themeChanged = themePreset !== previous.themePreset;
      const motionChanged =
        motionFollowsSystem !== previous.motionFollowsSystem ||
        (!motionFollowsSystem && motionPaused !== previous.motionPaused);

      if (themeChanged) applyExperienceTheme(themePreset);
      if (
        themeChanged ||
        effectsMode !== previous.effectsMode ||
        motionChanged
      ) {
        writeExperience({
          themePreset,
          effectsMode,
          motionPaused: motionFollowsSystem ? undefined : motionPaused,
        });
      }
    });

    motion.addEventListener("change", syncSystemMotion);
    return () => {
      unsubscribe();
      motion.removeEventListener("change", syncSystemMotion);
    };
  }, []);
}
