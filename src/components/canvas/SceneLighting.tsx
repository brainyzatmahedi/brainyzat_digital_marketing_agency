import { EnvironmentPortal } from "@react-three/drei/core/Environment";
import { Lightformer } from "@react-three/drei/core/Lightformer";

export default function SceneLighting() {
  return (
    <EnvironmentPortal frames={1} resolution={64}>
      <Lightformer position={[1, 3, 4]} scale={[6, 4]} intensity={3} />
      <Lightformer
        position={[-3, 1, 0]}
        scale={[1, 5]}
        color="#8b5cff"
        intensity={4}
      />
      <Lightformer
        position={[3, -1, -2]}
        scale={[1, 5]}
        color="#22d3c5"
        intensity={3}
      />
    </EnvironmentPortal>
  );
}
