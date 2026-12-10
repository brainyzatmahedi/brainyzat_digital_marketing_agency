import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  AdditiveBlending,
  Color,
  Group,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  type PlaneGeometry,
} from "three";
import { isMotionPaused, useSceneStore } from "@/store/sceneStore";
import { rayTextureCanvas } from "./effectTextures";

export function LightRays({ count }: { count: number }) {
  const group = useRef<Group>(null);
  const rays = useRef<InstancedMesh<PlaneGeometry, MeshBasicMaterial>>(null);
  const angle = useRef(0);
  const canvas = useMemo(() => rayTextureCanvas(), []);
  const scratch = useRef({
    matrix: new Object3D(),
    from: new Color(),
    to: new Color(),
    tint: new Color(),
    white: new Color("#ffffff"),
    themeA: "",
    themeB: "",
    count: 0,
  });

  useFrame((_, delta) => {
    const mesh = rays.current;
    if (!mesh || !group.current) return;
    const work = scratch.current;
    const scene = useSceneStore.getState();
    const motionPaused = isMotionPaused(scene);
    const { current } = scene;

    if (work.count !== count) {
      for (let i = 0; i < count; i++) {
        const rotation = (i / count) * Math.PI * 2 + Math.sin(i * 11.2) * 0.09;
        const length = 3.2 + (i % 5) * 0.55;
        work.matrix.position.set(
          (-Math.sin(rotation) * length) / 2,
          (Math.cos(rotation) * length) / 2,
          0,
        );
        work.matrix.rotation.z = rotation;
        work.matrix.scale.set(0.047 + (i % 4) * 0.018, length, 1);
        work.matrix.updateMatrix();
        mesh.setMatrixAt(i, work.matrix.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      work.count = count;
      work.themeA = "";
    }

    const { a, b } = current.theme;
    if (a !== work.themeA || b !== work.themeB) {
      work.from.set(a);
      work.to.set(b);
      for (let i = 0; i < count; i++) {
        work.tint
          .copy(work.from)
          .lerp(work.to, (Math.cos(i * 1.94) + 1) / 2)
          .lerp(work.white, 0.18);
        mesh.setColorAt(i, work.tint);
      }
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      work.themeA = a;
      work.themeB = b;
    }

    if (!motionPaused)
      angle.current =
        (angle.current + Math.min(delta, 0.05) * 0.055) % (Math.PI * 2);
    group.current.rotation.z = angle.current;
    mesh.material.opacity = current.raysIntensity * 0.78;
    mesh.visible = current.raysIntensity > 0.002;
  });

  return (
    <group ref={group} position={[0, 0, -0.82]}>
      <instancedMesh
        ref={rays}
        args={[undefined, undefined, count]}
        frustumCulled={false}
        renderOrder={1}
      >
        <planeGeometry />
        <meshBasicMaterial
          blending={AdditiveBlending}
          transparent
          depthWrite={false}
          toneMapped={false}
        >
          <canvasTexture attach="map" args={[canvas]} />
        </meshBasicMaterial>
      </instancedMesh>
    </group>
  );
}
