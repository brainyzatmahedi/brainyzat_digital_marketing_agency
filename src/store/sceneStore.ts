import { create } from "zustand";
import type { Capabilities, Quality } from "@/lib/capabilities";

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
  sectionId: string | null;
  progress: number;
  pointer: { x: number; y: number };
  capabilities: Capabilities | null;
  quality: Quality;
  reducedMotion: boolean;
  target: SceneTarget;
  current: SceneTarget;
  setTarget: (patch: TargetPatch) => void;
};

export const defaultTarget: SceneTarget = {
  theme: { a: "#6d4bff", b: "#22d3c5" },
  pose: { x: 1.04, y: 0.13, z: 0, rotY: 0, scale: 0.87 },
  cameraZ: 6,
  raysIntensity: 0.7,
  bokehIntensity: 0.42,
  iconSet: "design",
};

export const useSceneStore = create<SceneState>()((set) => ({
  sectionId: null,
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
