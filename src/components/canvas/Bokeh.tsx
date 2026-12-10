import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import {
  AdditiveBlending,
  Color,
  InstancedMesh,
  MathUtils,
  MeshBasicMaterial,
  Object3D,
  type PlaneGeometry,
} from "three";
import { isMotionPaused, useSceneStore } from "@/store/sceneStore";

const count = 24;
const circles = Array.from({ length: count }, (_, index) => {
  const angle = index * 2.399963;
  const radius = 0.55 + (index % 11) * 0.21;
  return {
    x: Math.cos(angle) * radius * 1.55,
    y: Math.sin(angle) * radius,
    depth: (index % 7) / 6,
    size: 0.2 + ((index * 17) % 23) * 0.035,
  };
});

export function Bokeh({ canvas }: { canvas: HTMLCanvasElement }) {
  const mesh = useRef<InstancedMesh<PlaneGeometry, MeshBasicMaterial>>(null);
  const scratch = useRef({
    object: new Object3D(),
    tint: new Color(),
    blend: new Color(),
    x: 0,
    y: 0,
    time: 0,
  });

  useFrame((_, delta) => {
    if (!mesh.current) return;
    const work = scratch.current;
    const scene = useSceneStore.getState();
    const motionPaused = isMotionPaused(scene);
    const { current, pointer } = scene;
    mesh.current.visible = current.bokehIntensity > 0.002;
    if (!mesh.current.visible) return;

    const dt = Math.min(delta, 0.05);
    work.x = motionPaused ? 0 : MathUtils.damp(work.x, pointer.x, 3, dt);
    work.y = motionPaused ? 0 : MathUtils.damp(work.y, pointer.y, 3, dt);
    if (!motionPaused) work.time += dt;
    mesh.current.material.opacity = current.bokehIntensity * 0.57;
    mesh.current.material.color.copy(
      work.tint
        .set(current.theme.a)
        .lerp(work.blend.set(current.theme.b), 0.55),
    );

    for (let i = 0; i < circles.length; i++) {
      const circle = circles[i];
      const parallax = 0.08 + circle.depth * 0.42;
      work.object.position.set(
        circle.x + work.x * parallax,
        circle.y + work.y * parallax + Math.sin(work.time * 0.34 + i) * 0.12,
        -2.4 + circle.depth * 1.35,
      );
      work.object.scale.setScalar(circle.size);
      work.object.updateMatrix();
      mesh.current.setMatrixAt(i, work.object.matrix);
    }
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, count]}
      frustumCulled={false}
      renderOrder={0}
    >
      <planeGeometry />
      <meshBasicMaterial
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        toneMapped={false}
      >
        <canvasTexture attach="map" args={[canvas]} />
      </meshBasicMaterial>
    </instancedMesh>
  );
}
