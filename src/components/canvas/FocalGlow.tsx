import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { AdditiveBlending, Color, type Sprite } from "three";
import { isMotionPaused, useSceneStore } from "@/store/sceneStore";

export function FocalGlow({ canvas }: { canvas: HTMLCanvasElement }) {
  const sprite = useRef<Sprite>(null);
  const clock = useRef(0);
  const colors = useMemo(
    () => ({ secondary: new Color(), core: new Color("#d8deff") }),
    [],
  );

  useFrame((_, delta) => {
    if (!sprite.current) return;
    const scene = useSceneStore.getState();
    const motionPaused = isMotionPaused(scene);
    const { current } = scene;
    if (!motionPaused) clock.current += Math.min(delta, 0.05);
    const pulse = Math.sin(clock.current * 1.15);
    sprite.current.scale.setScalar(2.45 + pulse * 0.12);
    sprite.current.material.opacity = 0.66 + pulse * 0.05;
    sprite.current.material.color
      .set(current.theme.a)
      .lerp(colors.secondary.set(current.theme.b), 0.37)
      .lerp(colors.core, 0.49);
  });

  return (
    <sprite ref={sprite} position={[0, 0, -0.55]} renderOrder={2}>
      <spriteMaterial
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        toneMapped={false}
      >
        <canvasTexture attach="map" args={[canvas]} />
      </spriteMaterial>
    </sprite>
  );
}
