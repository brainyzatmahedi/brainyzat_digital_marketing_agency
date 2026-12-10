import { create } from "zustand";
import type { Capabilities, Quality } from "@/lib/capabilities";
import { sceneMap, type SceneId } from "@/content/sceneMap";
import type { ServiceSlug } from "@/content/services";
import type { EffectsMode, ThemePreset } from "@/content/experience";

export type SceneTarget = {
  theme: { a: string; b: string };
  pose: { x: number; y: number; z: number; rotY: number; scale: number };
  cameraZ: number;
  raysIntensity: number;
  bokehIntensity: number;
  iconSet: "design" | "tech" | "marketing";
};

type TargetPatch = Omit<Partial<SceneTarget>, "theme" | "pose"> & {
  theme?: Partial<SceneTarget["theme"]>;
  pose?: Partial<SceneTarget["pose"]>;
};

type SceneState = {
  sectionId: SceneId | null;
  activeService: ServiceSlug | null;
  hoveredService: ServiceSlug | null;
  focusedService: ServiceSlug | null;
  progress: number;
  pointer: { x: number; y: number };
  capabilities: Capabilities | null;
  quality: Quality;
  reducedMotion: boolean;
  themePreset: ThemePreset;
  effectsMode: EffectsMode;
  renderEffectsMode: Exclude<EffectsMode, "off">;
  motionPaused: boolean;
  motionFollowsSystem: boolean;
  experienceReady: boolean;
  setThemePreset: (themePreset: ThemePreset) => void;
  setEffectsMode: (effectsMode: EffectsMode) => void;
  setMotionPaused: (motionPaused: boolean) => void;
  target: SceneTarget;
  current: SceneTarget;
  setTarget: (patch: TargetPatch) => void;
};

export const defaultTarget: SceneTarget = sceneMap.hero;

export function isMotionPaused(state: SceneState) {
  return state.reducedMotion || state.motionPaused;
}

export const useSceneStore = create<SceneState>()((set) => ({
  sectionId: null,
  activeService: null,
  hoveredService: null,
  focusedService: null,
  progress: 0,
  pointer: { x: 0, y: 0 },
  capabilities: null,
  quality: "low",
  reducedMotion: false,
  themePreset: "violet",
  effectsMode: "full",
  renderEffectsMode: "full",
  motionPaused: false,
  motionFollowsSystem: true,
  experienceReady: false,
  setThemePreset: (themePreset) => set({ themePreset }),
  setEffectsMode: (effectsMode) =>
    set(
      effectsMode === "off"
        ? { effectsMode, hoveredService: null }
        : { effectsMode, renderEffectsMode: effectsMode },
    ),
  setMotionPaused: (motionPaused) =>
    set({ motionPaused, motionFollowsSystem: false }),
  target: defaultTarget,
  current: {
    ...defaultTarget,
    theme: { ...defaultTarget.theme },
    pose: { ...defaultTarget.pose },
  },
  setTarget: ({ theme, pose, ...patch }) =>
    set(({ target }) => ({
      target: {
        ...target,
        ...patch,
        theme: theme ? { ...target.theme, ...theme } : target.theme,
        pose: pose ? { ...target.pose, ...pose } : target.pose,
        raysIntensity: clampIntensity(
          patch.raysIntensity ?? target.raysIntensity,
        ),
        bokehIntensity: clampIntensity(
          patch.bokehIntensity ?? target.bokehIntensity,
        ),
      },
    })),
}));

function clampIntensity(value: number) {
  return Math.min(1, Math.max(0, value));
}
