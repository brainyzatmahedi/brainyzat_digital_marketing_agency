import { create } from "zustand";
import type { Capabilities, Quality } from "@/lib/capabilities";
import { sceneMap, type SceneId } from "@/content/sceneMap";
import type { ServiceSlug } from "@/content/services";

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
  target: SceneTarget;
  current: SceneTarget;
  setTarget: (patch: TargetPatch) => void;
};

export const defaultTarget: SceneTarget = sceneMap.hero;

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
