import { useGLTF } from "@react-three/drei";
import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Box3, Vector3 } from "three";

const modelPath = "/models/hand.glb";

class HandLoadBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function CenteredHand({ onReady }: { onReady: () => void }) {
  const { scene } = useGLTF(modelPath, "/draco/", false);
  const fit = useMemo(() => {
    const bounds = new Box3().setFromObject(scene, true);
    const size = bounds.getSize(new Vector3());
    const longestSide = Math.max(size.x, size.y, size.z);
    if (!Number.isFinite(longestSide) || longestSide <= 0) return null;

    return {
      offset: bounds.getCenter(new Vector3()).negate(),
      scale: 3 / longestSide,
    };
  }, [scene]);

  useEffect(() => {
    if (fit) onReady();
  }, [fit, onReady]);

  if (!fit) return null;
  return (
    <group scale={fit.scale} name="hero-hand">
      <group position={fit.offset}>
        <primitive object={scene} />
      </group>
    </group>
  );
}

export function HandModel({ onReady }: { onReady: () => void }) {
  const [available, setAvailable] = useState(false);

  useEffect(() => {
    const abort = new AbortController();
    async function check() {
      try {
        const response = await fetch(modelPath, {
          method: "HEAD",
          signal: abort.signal,
        });
        const contentType = response.headers.get("content-type");
        if (
          response.ok &&
          !contentType?.includes("text/html") &&
          !abort.signal.aborted
        ) {
          setAvailable(true);
        }
      } catch {
        // The cube cluster remains visible when the optional model is unreachable.
      }
    }
    void check();
    return () => abort.abort();
  }, []);

  if (!available) return null;
  return (
    <HandLoadBoundary>
      <Suspense fallback={null}>
        <CenteredHand onReady={onReady} />
      </Suspense>
    </HandLoadBoundary>
  );
}
