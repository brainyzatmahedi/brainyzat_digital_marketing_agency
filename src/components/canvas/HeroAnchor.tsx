import { useFrame } from "@react-three/fiber";
import { useRef, type ReactNode } from "react";
import { Group, MathUtils } from "three";
import { useSceneStore } from "@/store/sceneStore";

export function HeroAnchor({ children }: { children: ReactNode }) {
  const anchor = useRef<Group>(null);
  const framing = useRef<Group>(null);
  const parallax = useRef({ x: 0, y: 0 });

  useFrame(({ viewport }, delta) => {
    if (!anchor.current || !framing.current) return;
    const {
      current: { pose },
      pointer,
      reducedMotion,
    } = useSceneStore.getState();
    const offset = parallax.current;
    const dt = Math.min(delta, 0.05);
    offset.x = reducedMotion ? 0 : MathUtils.damp(offset.x, pointer.x, 5, dt);
    offset.y = reducedMotion ? 0 : MathUtils.damp(offset.y, pointer.y, 5, dt);

    anchor.current.position.set(
      pose.x + offset.x * 0.12,
      pose.y + offset.y * 0.08,
      pose.z,
    );
    anchor.current.rotation.set(
      offset.y * 0.16,
      pose.rotY + offset.x * 0.28,
      0,
    );
    anchor.current.scale.setScalar(pose.scale);

    const wide = MathUtils.smoothstep(viewport.aspect, 0.48, 1.48);
    framing.current.position.set(-1.12 * (1 - wide), 0.62 * (1 - wide), 0);
    framing.current.scale.setScalar(MathUtils.lerp(0.49, 1, wide));
  }, -1);

  return (
    <group ref={anchor}>
      <group ref={framing}>{children}</group>
    </group>
  );
}
