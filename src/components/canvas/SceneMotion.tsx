import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Color, MathUtils } from "three";
import { useSceneStore } from "@/store/sceneStore";

export function SceneMotion({
  gradient,
}: {
  gradient: RefObject<HTMLDivElement | null>;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const colors = useMemo(() => {
    const { theme } = useSceneStore.getState().current;
    return {
      a: new Color(theme.a),
      b: new Color(theme.b),
      goalA: new Color(),
      goalB: new Color(),
    };
  }, []);
  const lastTheme = useRef({ a: "", b: "" });
  const lastWrite = useRef(-Infinity);

  useEffect(
    () =>
      useSceneStore.subscribe(({ target }, previous) => {
        if (target !== previous.target) invalidate();
      }),
    [invalidate],
  );

  useFrame(({ camera }, delta) => {
    const { current, target, reducedMotion } = useSceneStore.getState();
    const dt = Math.min(delta, 0.05);
    const damping = 3.8;
    const alpha = reducedMotion ? 1 : MathUtils.damp(0, 1, damping, dt);
    const ease = (value: number, goal: number) =>
      reducedMotion ? goal : MathUtils.damp(value, goal, damping, dt);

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
    current.theme.a = `#${colors.a.getHexString()}`;
    current.theme.b = `#${colors.b.getHexString()}`;

    const style = gradient.current?.style;
    const now = performance.now();
    if (!style || (!reducedMotion && now - lastWrite.current < 50)) return;
    lastWrite.current = now;
    if (style.getPropertyValue("--scene-a") !== current.theme.a)
      style.setProperty("--scene-a", current.theme.a);
    if (style.getPropertyValue("--scene-b") !== current.theme.b)
      style.setProperty("--scene-b", current.theme.b);
  }, -2);

  return null;
}
