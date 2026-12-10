import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { MathUtils, type Mesh } from "three";
import { defaultTarget, useSceneStore } from "@/store/sceneStore";

export function PlaceholderKnot() {
  const mesh = useRef<Mesh>(null);
  const spin = useRef(0);
  const tilt = useRef(0);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(
    () =>
      useSceneStore.subscribe(({ target }, previous) => {
        if (target !== previous.target) invalidate();
      }),
    [invalidate],
  );

  useFrame(({ camera }, delta) => {
    const knot = mesh.current;
    if (!knot) return;

    const { current, target, pointer, reducedMotion } =
      useSceneStore.getState();
    const dt = Math.min(delta, 0.05);
    const ease = (value: number, goal: number) =>
      reducedMotion ? goal : MathUtils.damp(value, goal, 5, dt);
    const pose = current.pose;

    spin.current = reducedMotion
      ? 0
      : (spin.current + dt * 0.18) % (2 * Math.PI);
    tilt.current = ease(tilt.current, reducedMotion ? 0 : pointer.y * 0.28);
    pose.x = ease(pose.x, target.pose.x);
    pose.y = ease(pose.y, target.pose.y);
    pose.z = ease(pose.z, target.pose.z);
    pose.rotY = ease(
      pose.rotY,
      target.pose.rotY + (reducedMotion ? 0 : pointer.x * 0.38),
    );
    pose.scale = ease(pose.scale, target.pose.scale);
    current.cameraZ = ease(current.cameraZ, target.cameraZ);
    current.theme.a = target.theme.a;
    current.theme.b = target.theme.b;
    current.raysIntensity = ease(current.raysIntensity, target.raysIntensity);
    current.bokehIntensity = ease(
      current.bokehIntensity,
      target.bokehIntensity,
    );
    current.iconSet = target.iconSet;

    knot.position.set(pose.x, pose.y, pose.z);
    knot.rotation.set(tilt.current, pose.rotY + spin.current, 0);
    knot.scale.setScalar(pose.scale);
    camera.position.z = current.cameraZ;
  });

  const { x, y, z } = defaultTarget.pose;
  return (
    <mesh ref={mesh} position={[x, y, z]}>
      <torusKnotGeometry args={[0.8, 0.24, 96, 16]} />
      <meshStandardMaterial color="#a895ff" roughness={0.3} metalness={0.65} />
    </mesh>
  );
}
