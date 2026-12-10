import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  AdditiveBlending,
  Color,
  MathUtils,
  type Mesh,
  type ShaderMaterial,
} from "three";
import { isMotionPaused, useSceneStore } from "@/store/sceneStore";

const vertexShader = `
  varying vec2 vGround;
  void main() {
    vGround = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragmentShader = `
  uniform float strength;
  uniform vec3 tint;
  varying vec2 vGround;
  void main() {
    vec2 cells = vGround / 0.55;
    vec2 distanceToLine = abs(fract(cells + 0.5) - 0.5);
    vec2 pixels = max(fwidth(cells), vec2(0.001));
    vec2 lines = 1.0 - smoothstep(vec2(0.1), vec2(1.15), distanceToLine / pixels);
    float edgeFade = 1.0 - smoothstep(0.15, 1.0, length(vGround * vec2(0.13, 0.095)));
    gl_FragColor = vec4(tint, max(lines.x, lines.y) * edgeFade * strength);
  }
`;

export function ProcessGrid() {
  const plane = useRef<Mesh>(null);
  const material = useRef<ShaderMaterial>(null);
  const strength = useRef(0);
  const uniforms = useMemo(
    () => ({
      strength: { value: 0 },
      tint: { value: new Color("#849bff") },
    }),
    [],
  );

  useFrame((_, delta) => {
    if (!plane.current) return;
    const scene = useSceneStore.getState();
    const motionPaused = isMotionPaused(scene);
    const { sectionId } = scene;
    const target = sectionId?.startsWith("process-") ? 0.27 : 0;
    strength.current = motionPaused
      ? target
      : MathUtils.damp(strength.current, target, 3.8, Math.min(delta, 0.05));
    plane.current.visible = strength.current > 0.002;
    if (material.current)
      material.current.uniforms.strength.value = strength.current;
  });

  return (
    <mesh
      ref={plane}
      visible={false}
      position={[0, -1.55, -3]}
      rotation={[-Math.PI / 2, 0, 0]}
      renderOrder={-1}
    >
      <planeGeometry args={[16, 20]} />
      <shaderMaterial
        ref={material}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={AdditiveBlending}
        toneMapped={false}
      />
    </mesh>
  );
}
