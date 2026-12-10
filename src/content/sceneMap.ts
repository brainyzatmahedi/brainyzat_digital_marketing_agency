import type { SceneTarget } from "@/store/sceneStore";

const processScene: SceneTarget = {
  theme: { a: "#101e62", b: "#234ab0" },
  pose: { x: 0, y: -1.05, z: -0.35, rotY: 0, scale: 0.74 },
  cameraZ: 6.4,
  raysIntensity: 0.28,
  bokehIntensity: 0.12,
  iconSet: "tech",
};

export const sceneMap = {
  hero: {
    theme: { a: "#6d4bff", b: "#9a65ff" },
    pose: { x: 0, y: 0, z: 0, rotY: 0, scale: 0.9 },
    cameraZ: 6,
    raysIntensity: 1,
    bokehIntensity: 0,
    iconSet: "design",
  },
  about: {
    theme: { a: "#34248f", b: "#6265d9" },
    pose: { x: 1.6, y: 0.05, z: -0.2, rotY: -0.22, scale: 0.8 },
    cameraZ: 6.35,
    raysIntensity: 0.4,
    bokehIntensity: 0.18,
    iconSet: "design",
  },
  "cap-design": {
    theme: { a: "#6d4bff", b: "#c04bff" },
    pose: { x: 0.94, y: 0.12, z: 0, rotY: 0.22, scale: 0.9 },
    cameraZ: 5.8,
    raysIntensity: 0.7,
    bokehIntensity: 0.16,
    iconSet: "design",
  },
  "cap-tech": {
    theme: { a: "#2442d9", b: "#2f86ff" },
    pose: { x: 0.72, y: 0.2, z: 0.05, rotY: -0.35, scale: 0.9 },
    cameraZ: 6,
    raysIntensity: 0.5,
    bokehIntensity: 0.23,
    iconSet: "tech",
  },
  "cap-marketing": {
    theme: { a: "#006e95", b: "#22d3c5" },
    pose: { x: 0.95, y: 0.04, z: 0.15, rotY: 0.32, scale: 0.93 },
    cameraZ: 5.95,
    raysIntensity: 0.6,
    bokehIntensity: 0.32,
    iconSet: "marketing",
  },
  "process-1": { ...processScene, pose: { ...processScene.pose, rotY: -0.6 } },
  "process-2": { ...processScene, pose: { ...processScene.pose, rotY: -0.2 } },
  "process-3": { ...processScene, pose: { ...processScene.pose, rotY: 0.2 } },
  "process-4": { ...processScene, pose: { ...processScene.pose, rotY: 0.6 } },
  results: {
    theme: { a: "#345bff", b: "#8652ef" },
    pose: { x: 0.8, y: 0.03, z: 0, rotY: -0.1, scale: 0.88 },
    cameraZ: 6.45,
    raysIntensity: 0.2,
    bokehIntensity: 1,
    iconSet: "marketing",
  },
  social: {
    theme: { a: "#101739", b: "#293566" },
    pose: { x: 1.85, y: 0, z: -0.2, rotY: -0.28, scale: 0.67 },
    cameraZ: 6.55,
    raysIntensity: 0.1,
    bokehIntensity: 0.15,
    iconSet: "design",
  },
  blog: {
    theme: { a: "#101832", b: "#253b63" },
    pose: { x: 1.5, y: -0.05, z: -0.3, rotY: -0.1, scale: 0.64 },
    cameraZ: 6.65,
    raysIntensity: 0.05,
    bokehIntensity: 0.06,
    iconSet: "design",
  },
  cta: {
    theme: { a: "#22d3c5", b: "#6d4bff" },
    pose: { x: 0, y: 0.05, z: 0.2, rotY: 0, scale: 1.12 },
    cameraZ: 5.85,
    raysIntensity: 0.8,
    bokehIntensity: 0.34,
    iconSet: "marketing",
  },
  calm: {
    theme: { a: "#111733", b: "#272750" },
    pose: { x: 1.35, y: -0.15, z: -0.45, rotY: 0, scale: 0.58 },
    cameraZ: 6.8,
    raysIntensity: 0,
    bokehIntensity: 0,
    iconSet: "design",
  },
} satisfies Record<string, SceneTarget>;

export type SceneId = keyof typeof sceneMap;

export function isSceneId(value: string | undefined): value is SceneId {
  return value !== undefined && Object.hasOwn(sceneMap, value);
}

export function getSceneTarget(id: SceneId, mobile: boolean): SceneTarget {
  const target = sceneMap[id];
  if (!mobile) return target;

  const { pose } = target;
  return {
    ...target,
    pose: {
      ...pose,
      x: pose.x * 0.25,
      y: pose.y + 1.2,
      scale: pose.scale * 0.8,
    },
  };
}
