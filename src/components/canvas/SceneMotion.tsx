import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Color, MathUtils } from "three";
import { themeBlend, themePresets } from "@/content/experience";
import { isMotionPaused, useSceneStore } from "@/store/sceneStore";

export function SceneMotion({
  gradient,
}: {
  gradient: RefObject<HTMLDivElement | null>;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const colors = useMemo(
    () => ({
      a: new Color(),
      b: new Color(),
      goalA: new Color(),
      goalB: new Color(),
      tint: new Color(),
      blended: new Color(),
    }),
    [],
  );
  const lastTheme = useRef({ a: "", b: "" });
  const lastWrite = useRef(-Infinity);
  const snapNext = useRef(true);

  useEffect(
    () =>
      useSceneStore.subscribe((state, previous) => {
        if (state.effectsMode === "off") {
          snapNext.current = true;
          return;
        }
        if (
          state.target !== previous.target ||
          state.themePreset !== previous.themePreset ||
          isMotionPaused(state) !== isMotionPaused(previous) ||
          state.effectsMode !== previous.effectsMode
        )
          invalidate();
      }),
    [invalidate],
  );

  useFrame(({ camera }, delta) => {
    const scene = useSceneStore.getState();
    const motionPaused = isMotionPaused(scene);
    const { current, target, themePreset } = scene;
    const snap = motionPaused || snapNext.current;
    snapNext.current = false;
    const dt = Math.min(delta, 0.05);
    const damping = 3.8;
    const alpha = snap ? 1 : MathUtils.damp(0, 1, damping, dt);
    const ease = (value: number, goal: number) =>
      snap ? goal : MathUtils.damp(value, goal, damping, dt);

    current.pose.x = ease(current.pose.x, target.pose.x);
    current.pose.y = ease(current.pose.y, target.pose.y);
    current.pose.z = ease(current.pose.z, target.pose.z);
    current.pose.rotY = ease(current.pose.rotY, target.pose.rotY);
    current.pose.scale = ease(current.pose.scale, target.pose.scale);
    current.cameraZ = ease(current.cameraZ, target.cameraZ);
    current.raysIntensity = ease(current.raysIntensity, target.raysIntensity);
    current.bokehIntensity = ease(
      current.bokehIntensity,
      target.bokehIntensity,
    );
    camera.position.z = current.cameraZ;

    if (
      target.theme.a !== lastTheme.current.a ||
      target.theme.b !== lastTheme.current.b
    ) {
      colors.goalA.set(target.theme.a);
      colors.goalB.set(target.theme.b);
      lastTheme.current = target.theme;
    }
    colors.a.lerp(colors.goalA, alpha);
    colors.b.lerp(colors.goalB, alpha);
    const preset = themePresets[themePreset];
    current.theme.a = `#${colors.blended.copy(colors.a).lerp(colors.tint.set(preset.a), themeBlend).getHexString()}`;
    current.theme.b = `#${colors.blended.copy(colors.b).lerp(colors.tint.set(preset.b), themeBlend).getHexString()}`;

    const style = gradient.current?.style;
    const now = performance.now();
    if (!style || (!snap && now - lastWrite.current < 50)) return;
    lastWrite.current = now;
    const a = `#${colors.a.getHexString()}`;
    const b = `#${colors.b.getHexString()}`;
    if (style.getPropertyValue("--scene-base-a") !== a)
      style.setProperty("--scene-base-a", a);
    if (style.getPropertyValue("--scene-base-b") !== b)
      style.setProperty("--scene-base-b", b);
  }, -2);

  return null;
}
